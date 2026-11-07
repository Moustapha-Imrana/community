import { apiClient } from '../lib/apiClient';
import type {
  ApiResponse,
  Partner,
  PartnerProposal,
  PartnerProposalPayload,
  RequestOptions,
} from '../types';

export const partnerService = {
  async getPartners(options?: RequestOptions): Promise<ApiResponse<Partner[]>> {
    return apiClient.getFirstPageList<Partner>('/partners/', options);
  },

  async submitProposal(
    payload: PartnerProposalPayload
  ): Promise<ApiResponse<PartnerProposal>> {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== null) formData.append(key, value);
    });
    return apiClient.post<PartnerProposal>('/partners/proposals/', formData, true);
  },
};
