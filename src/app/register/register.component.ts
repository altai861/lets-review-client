import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../service/auth.service';

@Component({
    selector: 'app-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss'],
    imports: [ReactiveFormsModule, CommonModule, RouterModule],
    standalone: true // Хэрэв та Standalone components ашиглаж байгаа бол нэмнэ
})
export class RegisterComponent implements OnInit {
    registerForm!: FormGroup;
    submitted = false;
    errorMessage: string = '';

    constructor(
        private fb: FormBuilder,
        private router: Router,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.registerForm = this.fb.group(
            {
                username: ['', Validators.required],
                firstname: ['', Validators.required],
                lastname: ['', Validators.required],
                phoneNumber: [
                    '',
                    [Validators.required, Validators.pattern('^[0-9]{8}$')]
                ],
                email: ['', [Validators.required, Validators.email]],
                password: ['', [Validators.required, Validators.minLength(6)]],
                confirmPassword: ['', Validators.required]
            },
            { validators: this.passwordMatchValidator }
        );
    }

    // Нууц үг таарч байгаа эсэхийг шалгах custom validator
    passwordMatchValidator(form: FormGroup) {
        const password = form.get('password')?.value;
        const confirm = form.get('confirmPassword')?.value;
        return password === confirm ? null : { passwordMismatch: true };
    }

    onSubmit(): void {
        this.submitted = true;

        if (this.registerForm.invalid) {
            console.log('Форм буруу байна. Алдааг засна уу.');
            return;
        }

        const formData = this.registerForm.value;
        console.log('БҮРТГЭЛИЙН ӨГӨГДӨЛ 👉', formData);

        this.authService.register(
            formData.email,
            formData.password,
            formData.username,
            formData.firstname,
            formData.lastname,
            formData.phoneNumber
        ).subscribe({
            next: (response) => {
                console.log('Бүртгэл амжилттай:', response);
                this.router.navigate(['/login']);
            },
            error: (error) => {
                this.errorMessage = error.error.error || 'Үл мэдэгдэх алдаа гарлаа.';
                // Алдааны мэдэгдэл харуулах боломжтой
            }
        });
    }

    get f() {
        return this.registerForm.controls;
    }

    get passwordMismatch(): boolean {
        return !!(this.submitted && this.registerForm.errors?.['passwordMismatch']);
    }
}