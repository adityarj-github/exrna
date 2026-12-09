export interface Address {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  formatted: string;
}

export interface ContactInfo {
  phone: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  researchOperations: Address;
}

export const contactData: ContactInfo = {
  phone: "+91 7488879209",
  phoneHref: "tel:+917488879209",
  email: "admin@exrna.com",
  emailHref: "mailto:admin@exrna.com",
  researchOperations: {
    line1:
      "2nd Floor, Ashok Grande108, 3rd Main Road, 6th Cross, Opp to Elegant Fabrics",
    line2: "Ganganagar, Bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560032",
    country: "India",
    formatted:
      "2nd Floor, Ashok Grande108, 3rd Main Road, 6th Cross, Opp to Elegant Fabrics, Ganganagar, Bengaluru, Karnataka 560032, India",
  },
};
