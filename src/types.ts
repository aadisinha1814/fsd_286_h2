export interface Student {
  firstName: string;
  lastName: string;
  rollNo: string;
  password?: string;
  contactNumber: string;
}

export interface StudentFormData extends Student {
  confirmPassword?: string;
}
