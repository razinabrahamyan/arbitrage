// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface ILendingPool {
    function flashLoan(
        address receiverAddress,
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata modes,
        address onBehalfOf,
        bytes calldata params,
        uint16 referralCode
    ) external;
}

interface IUniswapV2Router {
    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        address to,
        uint256 deadline
    ) external returns (uint256[] memory amounts);
    
    function getAmountsOut(uint256 amountIn, address[] calldata path)
        external
        view
        returns (uint256[] memory amounts);
}

contract FlashLoanArbitrage is Ownable {
    ILendingPool public lendingPool;
    
    // Events
    event ArbitrageExecuted(
        address token,
        uint256 flashLoanAmount,
        uint256 profit,
        address buyRouter,
        address sellRouter
    );
    
    event ArbitrageFailed(
        address token,
        string reason
    );

    constructor(address _lendingPool, address initialOwner) Ownable(initialOwner) {
        lendingPool = ILendingPool(_lendingPool);
    }

    /**
     * @dev Execute flash loan arbitrage
     * @param asset Token to borrow
     * @param amount Amount to borrow
     * @param buyRouter Router for buying (cheaper DEX)
     * @param sellRouter Router for selling (expensive DEX)
     * @param buyPath Path for buying swap
     * @param sellPath Path for selling swap
     */
    function executeArbitrage(
        address asset,
        uint256 amount,
        address buyRouter,
        address sellRouter,
        address[] calldata buyPath,
        address[] calldata sellPath
    ) external onlyOwner {
        require(amount > 0, "Amount must be greater than 0");
        require(buyRouter != address(0), "Invalid buy router");
        require(sellRouter != address(0), "Invalid sell router");
        
        // Prepare flash loan parameters
        address[] memory assets = new address[](1);
        assets[0] = asset;
        
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = amount;
        
        uint256[] memory modes = new uint256[](1);
        modes[0] = 0; // 0 = no debt, 1 = stable, 2 = variable
        
        // Encode arbitrage parameters
        bytes memory params = abi.encode(
            buyRouter,
            sellRouter,
            buyPath,
            sellPath
        );
        
        // Execute flash loan
        lendingPool.flashLoan(
            address(this),
            assets,
            amounts,
            modes,
            address(this),
            params,
            0
        );
    }

    /**
     * @dev Flash loan callback function
     * This function is called by the lending pool after the flash loan is executed
     */
    function executeOperation(
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata premiums,
        address initiator,
        bytes calldata params
    ) external returns (bool) {
        require(msg.sender == address(lendingPool), "Caller must be lending pool");
        
        // Decode parameters
        (
            address buyRouter,
            address sellRouter,
            address[] memory buyPath,
            address[] memory sellPath
        ) = abi.decode(params, (address, address, address[], address[]));
        
        address asset = assets[0];
        uint256 amount = amounts[0];
        uint256 premium = premiums[0];
        
        try this._executeArbitrageLogic(
            asset,
            amount,
            buyRouter,
            sellRouter,
            buyPath,
            sellPath
        ) {
            // Calculate profit
            uint256 balance = IERC20(asset).balanceOf(address(this));
            uint256 amountToRepay = amount + premium;
            
            if (balance >= amountToRepay) {
                // Approve repayment
                IERC20(asset).approve(address(lendingPool), amountToRepay);
                
                // Calculate profit
                uint256 profit = balance - amountToRepay;
                
                emit ArbitrageExecuted(
                    asset,
                    amount,
                    profit,
                    buyRouter,
                    sellRouter
                );
                
                return true;
            } else {
                emit ArbitrageFailed(asset, "Insufficient balance to repay");
                return false;
            }
        } catch {
            emit ArbitrageFailed(asset, "Arbitrage execution failed");
            return false;
        }
    }

    /**
     * @dev Execute the actual arbitrage logic
     * This function is called externally to avoid stack too deep errors
     */
    function _executeArbitrageLogic(
        address asset,
        uint256 amount,
        address buyRouter,
        address sellRouter,
        address[] memory buyPath,
        address[] memory sellPath
    ) external {
        require(msg.sender == address(this), "Only self-call allowed");
        
        // Step 1: Buy on cheaper DEX
        IERC20(asset).approve(buyRouter, amount);
        
        uint256[] memory buyAmounts = IUniswapV2Router(buyRouter).swapExactTokensForTokens(
            amount,
            0, // Accept any amount
            buyPath,
            address(this),
            block.timestamp + 300 // 5 minutes deadline
        );
        
        uint256 boughtAmount = buyAmounts[buyAmounts.length - 1];
        
        // Step 2: Sell on expensive DEX
        address boughtToken = buyPath[buyPath.length - 1];
        IERC20(boughtToken).approve(sellRouter, boughtAmount);
        
        IUniswapV2Router(sellRouter).swapExactTokensForTokens(
            boughtAmount,
            0, // Accept any amount
            sellPath,
            address(this),
            block.timestamp + 300 // 5 minutes deadline
        );
    }

    /**
     * @dev Calculate potential arbitrage profit
     */
    function calculateArbitrageProfit(
        address asset,
        uint256 amount,
        address buyRouter,
        address sellRouter,
        address[] calldata buyPath,
        address[] calldata sellPath
    ) external view returns (uint256 profit, bool profitable) {
        try IUniswapV2Router(buyRouter).getAmountsOut(amount, buyPath) returns (uint256[] memory buyAmounts) {
            uint256 boughtAmount = buyAmounts[buyAmounts.length - 1];
            
            try IUniswapV2Router(sellRouter).getAmountsOut(boughtAmount, sellPath) returns (uint256[] memory sellAmounts) {
                uint256 soldAmount = sellAmounts[sellAmounts.length - 1];
                
                // Calculate flash loan fee (0.09% for Aave)
                uint256 flashLoanFee = (amount * 9) / 10000; // 0.09%
                uint256 amountToRepay = amount + flashLoanFee;
                
                if (soldAmount > amountToRepay) {
                    profit = soldAmount - amountToRepay;
                    profitable = true;
                } else {
                    profit = 0;
                    profitable = false;
                }
            } catch {
                profit = 0;
                profitable = false;
            }
        } catch {
            profit = 0;
            profitable = false;
        }
    }

    /**
     * @dev Emergency function to withdraw tokens
     */
    function emergencyWithdraw(address token) external onlyOwner {
        uint256 balance = IERC20(token).balanceOf(address(this));
        if (balance > 0) {
            IERC20(token).transfer(owner(), balance);
        }
    }

    /**
     * @dev Emergency function to withdraw ETH
     */
    function emergencyWithdrawETH() external onlyOwner {
        uint256 balance = address(this).balance;
        if (balance > 0) {
            payable(owner()).transfer(balance);
        }
    }

    /**
     * @dev Update lending pool address
     */
    function updateLendingPool(address _lendingPool) external onlyOwner {
        lendingPool = ILendingPool(_lendingPool);
    }

    /**
     * @dev Get contract balance for a specific token
     */
    function getBalance(address token) external view returns (uint256) {
        return IERC20(token).balanceOf(address(this));
    }

    /**
     * @dev Get ETH balance
     */
    function getETHBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
