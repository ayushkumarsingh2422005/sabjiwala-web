export type PublicProfile = {
  id: string;
  email: string;
  role: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  zone: string;
};

export function toPublicProfile(user: {
  _id: unknown;
  email: string;
  role: string;
  name?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  zone?: string | null;
}): PublicProfile {
  return {
    id: String(user._id),
    email: user.email,
    role: user.role,
    name: user.name || "",
    phone: user.phone || "",
    addressLine1: user.addressLine1 || "",
    addressLine2: user.addressLine2 || "",
    city: user.city || "",
    state: user.state || "",
    pincode: user.pincode || "",
    zone: user.zone || "",
  };
}
