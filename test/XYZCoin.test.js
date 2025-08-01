const XYZCoin = artifacts.require("XYZCoin");
const truffleAssert = require('truffle-assertions');

contract("XYZCoin", async accounts => {
  const owner = accounts[0];
  const recipient = accounts[1];
  const spender = accounts[2];

  it("should set the token name correctly", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    assert.equal(await xyzCoinInstance.name(), "XYZCoin", "The name of the token is incorrect.");
  });

  it("initial token balance of the creator account is equal to the total token supply", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let totalSupply = await xyzCoinInstance.totalSupply();
    let ownerBalance = await xyzCoinInstance.balanceOf(owner);
    assert.equal(ownerBalance.toNumber(), totalSupply.toNumber(), "Owner balance should be equal to total supply");
  });

  it("tokens can be transferred using the transfer() function", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 10;
    let initialOwnerBalance = await xyzCoinInstance.balanceOf(owner);
    let initialRecipientBalance = await xyzCoinInstance.balanceOf(recipient);

    await xyzCoinInstance.transfer(recipient, amount, { from: owner });

    let finalOwnerBalance = await xyzCoinInstance.balanceOf(owner);
    let finalRecipientBalance = await xyzCoinInstance.balanceOf(recipient);

    assert.equal(finalOwnerBalance.toNumber(), initialOwnerBalance.toNumber() - amount, "Owner balance should decrease");
    assert.equal(finalRecipientBalance.toNumber(), initialRecipientBalance.toNumber() + amount, "Recipient balance should increase");
  });

  it("an insufficient balance throws an error when trying to transfer tokens", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 2000; // More than total supply
    await truffleAssert.reverts(
      xyzCoinInstance.transfer(recipient, amount, { from: owner }),
      "ERC20: transfer amount exceeds balance",
      "Should revert for insufficient balance"
    );
  });

  it("the allowance can be set and read", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 50;

    await xyzCoinInstance.approve(spender, amount, { from: owner });
    let remainingAllowance = await xyzCoinInstance.allowance(owner, spender);

    assert.equal(remainingAllowance.toNumber(), amount, "Allowance should be set correctly");
  });

  it("accounts can transfer tokens on behalf of other accounts using transferFrom()", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 20;

    await xyzCoinInstance.approve(spender, amount, { from: owner });
    let initialOwnerBalance = await xyzCoinInstance.balanceOf(owner);
    let initialRecipientBalance = await xyzCoinInstance.balanceOf(recipient);

    await xyzCoinInstance.transferFrom(owner, recipient, amount, { from: spender });

    let finalOwnerBalance = await xyzCoinInstance.balanceOf(owner);
    let finalRecipientBalance = await xyzCoinInstance.balanceOf(recipient);
    let finalAllowance = await xyzCoinInstance.allowance(owner, spender);

    assert.equal(finalOwnerBalance.toNumber(), initialOwnerBalance.toNumber() - amount, "Owner balance should decrease after transferFrom");
    assert.equal(finalRecipientBalance.toNumber(), initialRecipientBalance.toNumber() + amount, "Recipient balance should increase after transferFrom");
    assert.equal(finalAllowance.toNumber(), 0, "Allowance should decrease to 0 after transferFrom");
  });

  it("transferring from an unauthorized account should revert the transaction", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 10;

    await truffleAssert.reverts(
      xyzCoinInstance.transferFrom(owner, recipient, amount, { from: accounts[3] }),
      "ERC20: insufficient allowance",
      "Should revert for unauthorized transferFrom"
    );
  });

  it("transfer() function must fire the Transfer event", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 5;

    let tx = await xyzCoinInstance.transfer(recipient, amount, { from: owner });
    truffleAssert.eventEmitted(tx, 'Transfer', (ev) => {
      return ev._from === owner && ev._to === recipient && ev._value.toNumber() === amount;
    }, "Transfer event should be emitted");
  });

  it("transferFrom() function must fire the Transfer event", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 5;

    await xyzCoinInstance.approve(spender, amount, { from: owner });
    let tx = await xyzCoinInstance.transferFrom(owner, recipient, amount, { from: spender });
    truffleAssert.eventEmitted(tx, 'Transfer', (ev) => {
      return ev._from === owner && ev._to === recipient && ev._value.toNumber() === amount;
    }, "Transfer event should be emitted by transferFrom");
  });

  it("approve() function must fire the Approval event", async () => {
    let xyzCoinInstance = await XYZCoin.deployed();
    let amount = 100;

    let tx = await xyzCoinInstance.approve(spender, amount, { from: owner });
    truffleAssert.eventEmitted(tx, 'Approval', (ev) => {
      return ev._owner === owner && ev._spender === spender && ev._value.toNumber() === amount;
    }, "Approval event should be emitted");
  });
});