import { ApiResponse, apiClient, RequestOptions } from '../lib/apiClient';
import { Partner } from '../types';

export interface PartnerProposalPayload {
  organization: string;
  partner_type: Partner['type'];
  city: string;
  public_description: string;
  website: string;
  contact_name: string;
  contact_email: string;
  support_type: string;
  details: string;
  logo: File | null;
}

export interface PartnerProposal {
  id: string;
  organization: string;
  created_at: string;
}

export const partnerService = {
  async getPartners(options?: RequestOptions): Promise<ApiResponse<Partner[]>> {
    return apiClient.getList<Partner>('/partners/', options);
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
