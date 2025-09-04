export default class UserCreateDto {
  constructor(data) {
    this.username = data.username; // Only for admin
    this.password = data.password;
    this.role = data.role;
    if (data.role !== 'administrator') {
      this.person = {
        identification: data.person.identification,
        firstName: data.person.firstName,
        lastName: data.person.lastName,
        email: data.person.email,
        phoneNumber: data.person.phoneNumber,
        bloodType: data.person.bloodType,
        address: data.person.address
      };
    }
    if (data.role === 'doctor') {
      this.doctorData = data.doctorData; // Only for doctor
    }
  }
}
