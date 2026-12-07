import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { StatusUpdateRequest, UserRequest } from '../models/user-request';
import { ForgotPasswordRequest } from '../models/forgot-password';
import { AuthenticationRequest } from '../models/authentication-dto';
import { PasswordUpdateRequest } from '../models/passwordUpdate-dto';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private url = environment.apiUrl;

  constructor(private http: HttpClient) { }


  deleteUser(id: number) {
    return this.http.post(`${this.url}/user/delete/${id}`, {}, { responseType: 'text' });
  }

  // user.service.ts
  signup(user: UserRequest) {
    return this.http.post(`${this.url}/user/signup`, user, { responseType: 'text' });
  }

  forgotPassoword(forgotPassword: ForgotPasswordRequest) {
    return this.http.post(`${this.url}/user/forgotPassword`, forgotPassword, { responseType: 'text' });
  }

  login(authRequest: AuthenticationRequest) {
    return this.http.post(`${this.url}/user/login`, authRequest, { responseType: 'text' });
  }

  checkToken() {
    return this.http.get(`${this.url}/user/checkToken`, { responseType: 'text' });
  }

  changePassword(passwordUpdateRequest: PasswordUpdateRequest) {
    return this.http.post(`${this.url}/user/changePassword`, passwordUpdateRequest, { responseType: 'text' });
  }

  getUsers() {
    return this.http.get(`${this.url}/user/get`);
  }

  updateUser(statusUpdateRequest: StatusUpdateRequest) {
    return this.http.post(`${this.url}/user/update`, statusUpdateRequest, { responseType: 'text' });
  }

  sendOtp(email: string) {
    return this.http.post(`${this.url}/user/sendOtp?email=${email}`, {}, { responseType: 'text' });
  }

 verifyOtp(email: string, otp: string) {
  const params = new HttpParams()
    .set('email', email)
    .set('otp', otp);

  return this.http.post(this.url + '/user/verifyOtp', null, {
    params: params,
    responseType: 'text'
  });
}
}