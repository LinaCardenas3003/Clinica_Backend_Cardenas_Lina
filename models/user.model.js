export const userCollection = "users";

export const userSchema = {
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    required: true,
    enum: ['administrator', 'doctor', 'patient']
  },
  person: {
    identification: { type: String, required: function() { return this.role !== 'administrator'; }, unique: true, sparse: true },
    firstName: { type: String, required: function() { return this.role !== 'administrator'; } },
    lastName: { type: String, required: function() { return this.role !== 'administrator'; } },
    phoneNumber: { type: String, required: function() { return this.role !== 'administrator'; } },
    bloodType: { type: String },
    address: { type: String }
  },
  doctorData: {
    code: { type: String },
    specialism: { type: String },
    startDate: { type: String },
    active: { type: Boolean, default: true }
  }
};
