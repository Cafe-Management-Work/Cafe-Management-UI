import { Component, OnInit, Optional } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { SnackbarService } from '../services/snackbar.service';
import { MatDialogRef } from '@angular/material/dialog';
import { GlobalConstants } from '../shared/global-constants';
import { UserRequest } from '../models/user-request';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent implements OnInit {

  password = true;
  confirmPassword = true;
  signupForm: any;
  responseMessage: any;

  // Workflow tracking flags
  isOtpSent = false;
  isOtpVerified = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private userService: UserService,
    private snackbarService: SnackbarService,
    @Optional() public dialogRef: MatDialogRef<SignupComponent>,
    private ngxService: NgxUiLoaderService
  ) { }

  ngOnInit(): void {
    this.signupForm = this.formBuilder.group({
      username: [null, [Validators.required, Validators.pattern(GlobalConstants.nameRegex)]],
      email: [null, [Validators.required, Validators.pattern(GlobalConstants.emailRegex)]],
      otp: [null, [Validators.required, Validators.pattern(GlobalConstants.otpRegex)]],
      contactNumber: [null],
      password: [null],
      confirmPassword: [null],
    });
  }

  sendOtp() {
    const email = this.signupForm.controls['email'].value;
    if (!email) return;

    this.ngxService.start();
    this.userService.sendOtp(email).subscribe((response: any) => {
      this.ngxService.stop();
      this.isOtpSent = true;
      this.snackbarService.opensnackbar(response.message || "OTP sent successfully to your email.", "success");
    }, (error) => {
      this.ngxService.stop();
      this.responseMessage = error.error?.message || error.error || GlobalConstants.genericError;
      this.snackbarService.opensnackbar(this.responseMessage, GlobalConstants.error);
    });
  }

 verifyOtp() {
    const otp = this.signupForm.controls['otp'].value;
    const email = this.signupForm.controls['email'].value;

    if (!otp || otp.length !== 6) {
      this.snackbarService.opensnackbar("Please enter a valid 6-digit OTP", GlobalConstants.error);
      return;
    }

    this.ngxService.start();
    this.userService.verifyOtp(email, otp).subscribe((response: any) => {
      console.log("OTP verification response:", response);
      this.ngxService.stop();

      const msg = typeof response === 'string' ? response : response?.message;

      if (msg === "OTP verified successfully.") {
        this.isOtpVerified = true;
        this.signupForm.controls['contactNumber'].setValidators([
          Validators.required,
          Validators.pattern(GlobalConstants.contactNumberRegex)
        ]);
        this.signupForm.controls['password'].setValidators([
          Validators.required,
          Validators.minLength(6)
        ]);
        this.signupForm.controls['confirmPassword'].setValidators([Validators.required]);

        this.signupForm.controls['contactNumber'].updateValueAndValidity();
        this.signupForm.controls['password'].updateValueAndValidity();
        this.signupForm.controls['confirmPassword'].updateValueAndValidity();

        this.snackbarService.opensnackbar("OTP verified! Please complete your details.", "success");
      } else {
        this.snackbarService.opensnackbar(msg || "OTP verification failed.", GlobalConstants.error);
      }
    }, (error) => {
      this.ngxService.stop();
      if (typeof error.error === 'string') {
        try {
          const parsed = JSON.parse(error.error);
          this.responseMessage = parsed.message || error.error;
        } catch {
          this.responseMessage = error.error;
        }
      } else {
        this.responseMessage = error.error?.message || GlobalConstants.genericError;
      }
      this.snackbarService.opensnackbar(this.responseMessage, GlobalConstants.error);
    });
  }

  // Unlock the rest of the form locally without calling a separate backend verify API

  // Enable validators for the remaining fields


  validateSubmit() {
    if (this.signupForm.controls['password'].value != this.signupForm.controls['confirmPassword'].value) {
      return true;
    } else {
      return false;
    }
  }

  handleSubmit() {
    if (this.signupForm.invalid || this.validateSubmit()) {
      this.responseMessage = 'Please complete all required fields and ensure passwords match.';
      this.snackbarService.opensnackbar(this.responseMessage, GlobalConstants.error);
      return;
    }

    this.ngxService.start();
    var formData = this.signupForm.value;
    var data: UserRequest = {
      name: formData.username,
      email: formData.email,
      contactNumber: formData.contactNumber,
      password: formData.password,
      otp: formData.otp,
      role: 'user'
    }

    this.userService.signup(data).subscribe((response: string) => {
      this.ngxService.stop();
      this.responseMessage = response;
      this.dialogRef.close();
      this.snackbarService.opensnackbar(this.responseMessage, "success");
      this.router.navigate(['/']);
    }, (error) => {
      this.ngxService.stop();
      if (error.error?.message) {
        this.responseMessage = error.error?.message;
      } else if (typeof error.error === 'string') {
        this.responseMessage = error.error;
      } else {
        this.responseMessage = GlobalConstants.genericError;
      }
      this.snackbarService.opensnackbar(this.responseMessage, GlobalConstants.error);
    });
  }
}