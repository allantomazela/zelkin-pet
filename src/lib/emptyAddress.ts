import type { AddressFormValue } from '@/components/registration/AddressFields'

export const EMPTY_ADDRESS: AddressFormValue = {
  phone: '',
  cep: '',
  street: '',
  addressNumber: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
}

export function addressFromPrivate(
  phone: string | null | undefined,
  cep: string | null | undefined,
  street: string | null | undefined,
  addressNumber: string | null | undefined,
  complement: string | null | undefined,
  neighborhood: string | null | undefined,
  city: string | null | undefined,
  state: string | null | undefined,
): AddressFormValue {
  return {
    phone: phone ?? '',
    cep: cep ?? '',
    street: street ?? '',
    addressNumber: addressNumber ?? '',
    complement: complement ?? '',
    neighborhood: neighborhood ?? '',
    city: city ?? '',
    state: state ?? '',
  }
}
