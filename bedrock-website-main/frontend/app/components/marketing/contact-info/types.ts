export interface ContactInfoType {
  address: AddressInfoType;
  email: string;
  phone: string;
}

export interface AddressInfoType {
  street: string;
  suite: string;
  city: string;
  state: string;
  zipCode: string;
}
