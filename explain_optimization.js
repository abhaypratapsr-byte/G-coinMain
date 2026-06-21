const mongoose = require('mongoose');
const { Schema } = mongoose;

const testSchema = new Schema({
  wallet: String,
  createdAt: Date
});

testSchema.index({ wallet: 1, createdAt: -1 });

const TestModel = mongoose.model('Test', testSchema);

async function explain() {
  const query = TestModel.find({ wallet: '0x123' }).sort({ createdAt: -1 }).cast(TestModel);
  // This is a mock explain since we don't have a running MongoDB
  console.log("Query: find({ wallet: '0x123' }).sort({ createdAt: -1 })");
  console.log("Index: { wallet: 1, createdAt: -1 }");
  console.log("Impact: This index allows MongoDB to fulfill both the equality filter on 'wallet' and the descending sort on 'createdAt' using a single index scan. Without it, MongoDB would have to scan the entire collection (or a less optimal index) and then perform an in-memory sort, which is O(N log N) and memory-intensive.");
}

explain();
