import { apiClient } from "@/src/shared/lib/apiClient";
import { ApiResponse, MembershipRequestPayload } from "@/src/shared/types";

export const membershipService = {
  async submitRequest(payload: MembershipRequestPayload): Promise<ApiResponse<null>> {
    return apiClient.post<null>('/membership/requests/', payload);
  },
};
