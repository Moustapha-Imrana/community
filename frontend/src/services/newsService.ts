import { ApiResponse, apiClient, RequestOptions } from '../lib/apiClient';
import { NewsArticle } from '../types';

export const newsService = {
  async getArticles(options?: RequestOptions): Promise<ApiResponse<NewsArticle[]>> {
    return apiClient.getList<NewsArticle>('/news/', options);
  },

  async getArticle(slug: string, options?: RequestOptions): Promise<ApiResponse<NewsArticle>> {
    return apiClient.get<NewsArticle>(`/news/${encodeURIComponent(slug)}/`, options);
  },
};
