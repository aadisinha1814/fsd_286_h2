import React, { useState, useEffect } from "react";
import { Student, StudentFormData } from "../types";
import { User, IdCard, Lock, Phone, Save, X } from "lucide-react";
import { motion } from "motion/react";

interface StudentFormProps {
  onSubmit: (data: StudentFormData) => void;
  initialData?: Student | null;
  onCancel?: () => void;
}

export default function StudentForm({ onSubmit, initialData, onCancel }: StudentFormProps) {
  const [formData, setFormData] = useState<StudentFormData>({
    firstName: "",
    lastName: "",
    rollNo: "",
    password: "",
    confirmPassword: "",
    contactNumber: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof StudentFormData, string>>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        password: "",
        confirmPassword: "",
      });
    }
  }, [initialData]);

  const validate = () => {
    const newErrors: Partial<Record<keyof StudentFormData, string>> = {};
    if (!formData.firstName) newErrors.firstName = "First name is required";
    if (!formData.lastName) newErrors.lastName = "Last name is required";
    if (!formData.rollNo) newErrors.rollNo = "Roll No/ID is required";
    if (!initialData) {
      if (!formData.password) newErrors.password = "Password is required";
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }
    if (!formData.contactNumber) newErrors.contactNumber = "Contact number is required";
    else if (!/^\d{10}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = "Invalid contact number (10 digits required)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
      if (!initialData) {
        setFormData({
          firstName: "",
          lastName: "",
          rollNo: "",
          password: "",
          confirmPassword: "",
          contactNumber: "",
        });
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof StudentFormData]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        {initialData ? "Update Student" : "Register Student"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <User size={16} /> First Name
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className={`w-full p-3 rounded-lg border ${
                errors.firstName ? "border-red-500" : "border-gray-200"
              } focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
              placeholder="John"
            />
            {errors.firstName && <p className="text-xs text-red-500">{errors.firstName}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <User size={16} /> Last Name
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className={`w-full p-3 rounded-lg border ${
                errors.lastName ? "border-red-500" : "border-gray-200"
              } focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
              placeholder="Doe"
            />
            {errors.lastName && <p className="text-xs text-red-500">{errors.lastName}</p>}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <IdCard size={16} /> Roll No / ID
          </label>
          <input
            type="text"
            name="rollNo"
            value={formData.rollNo}
            onChange={handleChange}
            disabled={!!initialData}
            className={`w-full p-3 rounded-lg border ${
              errors.rollNo ? "border-red-500" : "border-gray-200"
            } ${initialData ? "bg-gray-50 cursor-not-allowed" : ""} focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
            placeholder="S12345"
          />
          {errors.rollNo && <p className="text-xs text-red-500">{errors.rollNo}</p>}
        </div>

        {!initialData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Lock size={16} /> Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full p-3 rounded-lg border ${
                  errors.password ? "border-red-500" : "border-gray-200"
                } focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Lock size={16} /> Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full p-3 rounded-lg border ${
                  errors.confirmPassword ? "border-red-500" : "border-gray-200"
                } focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                placeholder="••••••••"
              />
              {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword}</p>}
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Phone size={16} /> Contact Number
          </label>
          <input
            type="text"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleChange}
            className={`w-full p-3 rounded-lg border ${
              errors.contactNumber ? "border-red-500" : "border-gray-200"
            } focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
            placeholder="9876543210"
          />
          {errors.contactNumber && <p className="text-xs text-red-500">{errors.contactNumber}</p>}
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
          >
            <Save size={18} />
            {initialData ? "Update Record" : "Register Student"}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <X size={18} />
              Cancel
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );
}
