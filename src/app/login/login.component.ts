import { Component, OnInit } from "@angular/core";
import { Router, RouterModule } from "@angular/router";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ReactiveFormsModule } from "@angular/forms";
import { AuthService } from "../service/auth.service";

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['login.component.scss'],
    imports: [RouterModule, ReactiveFormsModule, CommonModule],
    standalone: true // Хэрэв та Standalone components ашиглаж байгаа бол нэмнэ
})
export class LoginComponent implements OnInit {
    loginForm!: FormGroup;
    submitted = false;

    constructor(
        private fb: FormBuilder,
        private router: Router,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]]
        })
    }

    // Controls- руу хялбар хандах getter
    get f() {
        return this.loginForm.controls;
    }

    onSubmit(): void {
        this.submitted = true;

        // Хэрэв форм хүчингүй бол (invalid), цааш үргэлжлүүлэхгүй.
        if (this.loginForm.invalid) {
            console.log("Форм буруу байна. Алдааг засна уу.");
            return;
        }

        // Хэрэв форм зөв бол (valid), өгөгдлийг хэвлэнэ.
        const formData = this.loginForm.value;
        console.log("Нэвтрэх өгөгдөл: ", formData);

        this.authService.login(formData.email, formData.password).subscribe({
            next: (response) => {
                console.log("Нэвтрэлт амжилттай:", response);
                // Нэвтрэлт амжилттай бол үндсэн хуудсанд шилжих
                this.router.navigate(['/']);
            },
            error: (error) => {
                console.error("Нэвтрэлт амжилтгүй боллоо:", error);
                // Алдааны мэдэгдэл харуулах боломжтой
            }
        });
        // Энд нэвтрэх логик (API дуудах гэх мэт) явна.
    }
}