const crypto = require("crypto");

// ===== Transaction =====
class Transaction {
  constructor(from, to, amount, item = "") {
    this.from = from;
    this.to = to;
    this.amount = amount;
    this.item = item;
  }
}

// ===== Block =====
class Block {
  constructor(timestamp, transactions, previousHash = "") {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash("sha256")
      .update(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce)
      .digest("hex");
  }

  mineBlock(difficulty) {
    while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log(`Block mined: ${this.hash}`);
  }
}

// ===== Blockchain =====
class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingTransactions = [];
    this.wallets = {}; // user balances
  }

  createGenesisBlock() {
    return new Block(Date.now().toString(), [], "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addTransaction(transaction) {
    // Check if sender has enough money
    if (transaction.from !== null) {
      if (!this.wallets[transaction.from]) this.wallets[transaction.from] = 0;
      if (this.wallets[transaction.from] < transaction.amount) {
        console.log(`❌ Transaction failed: ${transaction.from} has insufficient funds`);
        return false;
      }
    }
    this.pendingTransactions.push(transaction);
    return true;
  }

  minePendingTransactions() {
    if (this.pendingTransactions.length === 0) {
      console.log("No transactions to mine.");
      return;
    }

    const block = new Block(Date.now().toString(), this.pendingTransactions, this.getLatestBlock().hash);
    console.log(`⏳ Mining block with ${this.pendingTransactions.length} transaction(s)...`);
    block.mineBlock(this.difficulty);
    this.chain.push(block);

    // Update wallets
    for (let tx of this.pendingTransactions) {
      if (tx.from !== null) this.wallets[tx.from] -= tx.amount;
      if (!this.wallets[tx.to]) this.wallets[tx.to] = 0;
      this.wallets[tx.to] += tx.amount;

      console.log(`💸 ${tx.from || "SYSTEM"} paid ${tx.amount} to ${tx.to} for ${tx.item}`);
      console.log(`💰 Wallets now:`, this.wallets);
    }

    this.pendingTransactions = [];
    console.log("✅ Block mined and wallets updated!\n");
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];
      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash) return false;
    }
    return true;
  }
}

// ===== Simulation =====
console.log("=== Ice Cream Sale Simulation ===");

// Initialize blockchain and wallets
let iceCoin = new Blockchain();
iceCoin.wallets["A"] = 0;   // Seller starts with 0
iceCoin.wallets["B"] = 100; // Buyer starts with 100

console.log("Initial wallets:", iceCoin.wallets);

// A sells 10 ice creams at 10 coins each
for (let i = 1; i <= 10; i++) {
  console.log(`\n🍦 Transaction ${i}: A sells ice cream to B for 10 coins`);
  iceCoin.addTransaction(new Transaction("B", "A", 10, "Ice Cream"));
  iceCoin.minePendingTransactions();
}

console.log("\n=== Final Wallets ===", iceCoin.wallets);
console.log("Blockchain valid?", iceCoin.isChainValid());
console.log(JSON.stringify(iceCoin, null, 2));
