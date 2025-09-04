export default class ProfileDto {
  constructor(data) {
    this._id = data._id;
    this.email = data.email || data.person?.email;
    this.role = data.role;
    this.person = data.person;
    this.doctorData = data.doctorData;
  }
}
