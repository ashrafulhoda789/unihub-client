"use client";

import { useState } from "react";
import Image from "next/image";
import {
    Camera,
    User,
    Mail,
    Link as LinkIcon,
    Loader2,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import { uploadToCloudinary } from "@/lib/upload";
import { updateUserProfile } from "@/lib/action/users";

export default function ProfileFormSection({ initialUser }) {
    const [loading, setLoading] = useState(false);
    const [uploadingImg, setUploadingImg] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    const [formData, setFormData] = useState({
        userId: initialUser?._id || initialUser?.id || "",
        name: initialUser?.name || "",
        email: initialUser?.email || "",
        avatar: initialUser?.image || "",
    });

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImg(true);
        setMessage({ type: "", text: "" });

        try {
            const uploadResult = await uploadToCloudinary(file);
            const uploadedUrl = uploadResult?.url || uploadResult?.secure_url;

            if (uploadedUrl) {
                setFormData((prev) => ({ ...prev, avatar: uploadedUrl }));
                setMessage({
                    type: "success",
                    text: "Image uploaded successfully! Click update to save changes.",
                });
            } else {
                setMessage({ type: "error", text: "Image upload failed." });
            }
        } catch (err) {
            console.error("Image upload failed:", err);
            setMessage({
                type: "error",
                text: err?.message || "Error uploading image.",
            });
        } finally {
            setUploadingImg(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const data = await updateUserProfile(formData);

            if (data?.success) {
                setMessage({
                    type: "success",
                    text: "Profile updated successfully!",
                });
            } else {
                setMessage({
                    type: "error",
                    text: data?.message || "Update failed.",
                });
            }
        } catch (err) {
            console.error("Profile update error:", err);
            setMessage({
                type: "error",
                text: err?.message || "Server error occurred.",
            });
        } finally {
            setLoading(false);
        }
    };

    const isSuccess = message.type === "success";

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-6 text-[#111827] md:grid-cols-3"
        >
            {/* Avatar Card */}
            <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 text-center">
                <div className="group relative h-32 w-32">
                    <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[#B45309]/40 bg-[#FFFFFF] p-1">
                        {formData.avatar ? (
                            <Image
                                src={formData.avatar}
                                alt="Avatar"
                                width={128}
                                height={128}
                                className="h-full w-full rounded-full object-cover"
                            />
                        ) : (
                            <User className="h-16 w-16 text-[#9CA3AF]" />
                        )}

                        {uploadingImg && (
                            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-[#111827]/60 text-[#FFFFFF]">
                                <Loader2 className="h-6 w-6 animate-spin" />
                            </div>
                        )}
                    </div>

                    <label className="absolute bottom-1 right-1 cursor-pointer rounded-full border border-[#FFFFFF] bg-[#B45309] p-2 text-[#FFFFFF] transition-colors hover:bg-[#92400E]">
                        <Camera size={16} />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            disabled={uploadingImg}
                        />
                    </label>
                </div>

                <div>
                    <h3 className="text-lg font-bold text-[#111827]">
                        {formData.name || "User Name"}
                    </h3>
                </div>
            </div>

            {/* Account Info Card */}
            <div className="space-y-5 rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 md:col-span-2">
                <h3 className="border-b border-[#E2E6EC] pb-3 font-semibold text-[#111827]">
                    Account Information
                </h3>

                {message.text && (
                    <div
                        className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-medium ${
                            isSuccess
                                ? "border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]"
                                : "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]"
                        }`}
                    >
                        {isSuccess ? (
                            <CheckCircle size={16} className="shrink-0" />
                        ) : (
                            <AlertCircle size={16} className="shrink-0" />
                        )}
                        <span>{message.text}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                            <User size={14} className="text-[#B45309]" /> Full Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    name: e.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2.5 text-sm text-[#111827] outline-none transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF]"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                            <Mail size={14} className="text-[#B45309]" /> Email Address
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    email: e.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2.5 text-sm text-[#111827] outline-none transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF]"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                        <LinkIcon size={14} className="text-[#B45309]" /> Profile Picture URL (or upload on the left)
                    </label>
                    <input
                        type="text"
                        value={formData.avatar}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                avatar: e.target.value,
                            }))
                        }
                        placeholder="https://res.cloudinary.com/..."
                        className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2.5 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF]"
                    />
                </div>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading || uploadingImg}
                        className="flex items-center gap-2 rounded-lg bg-[#B45309] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Update Profile
                    </button>
                </div>
            </div>
        </form>
    );
}