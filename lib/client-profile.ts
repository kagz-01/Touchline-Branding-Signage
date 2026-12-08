export type ClientProfile = {
  email: string;
  full_name: string;
  phone: string | null;
  company_name: string | null;
  job_title: string | null;
  department: string | null;
  address_line_1: string | null;
  address_line_2: string | null;
  city: string | null;
  county: string | null;
  postal_code: string | null;
  country: string;
  preferred_contact: 'email' | 'phone' | 'whatsapp';
};
