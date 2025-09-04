export const appointmentCollection = "appointments";

export const appointmentSchema = {
  apointment_date: { type: Date, required: true },
  patient_id: { type: String, required: true }, // ObjectId reference to patients collection
  doctor_id: { type: String, required: true }, // ObjectId reference to doctors collection
  office_id: { type: String, required: true }, // ObjectId reference to offices collection
  diagnosis: {
    clinical: { type: String },
    recommendations: { type: String }
  },
  medicines: [{
    code: { type: String, required: true },
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    note: { type: String }
  }]
};
