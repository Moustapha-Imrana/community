import { apiClient } from '../lib/apiClient';
import type { ApiResponse, MembershipRequestPayload } from '../types';

export const membershipService = {
  async submitRequest(payload: MembershipRequestPayload): Promise<ApiResponse<null>> {
    return apiClient.post<null>('/membership/requests/', payload);
  },
};
