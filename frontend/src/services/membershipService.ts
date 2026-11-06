import { apiClient, ApiResponse } from '../lib/apiClient';

export interface MembershipRequestPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  status_category: string;
  title: string;
  skills: string;
  availability: string;
  motivation: string;
  talent_directory_consent: boolean;
  accepts_charter: boolean;
}

export const membershipService = {
  async submitRequest(payload: MembershipRequestPayload): Promise<ApiResponse<null>> {
    return apiClient.post<null>('/membership/requests/', payload);
  },
};
