export const officesCollection = "offices";

export const officesSchema = {
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  floor: { type: Number, required: true },
  active: { type: Boolean, default: true }
};
