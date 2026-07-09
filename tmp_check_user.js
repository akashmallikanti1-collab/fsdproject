const mongoose = require('mongoose');
const uri = 'mongodb://127.0.0.1:27017/hyderabad_auto_erp';
const userSchema = new mongoose.Schema({ email: String, password: String }, { collection: 'users' });
const User = mongoose.model('User', userSchema);

mongoose.connect(uri).then(async () => {
  const u = await User.findOne({ email: 'hyundai@hyd.com' }).lean();
  console.log(JSON.stringify(u, null, 2));
  await mongoose.disconnect();
}).catch(err => {
  console.error('ERR', err.message);
  process.exit(1);
});
