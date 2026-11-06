import { ApiResponse, apiClient } from '../lib/apiClient';
import { NewsArticle } from '../types';

export const newsService = {
  async getArticles(): Promise<ApiResponse<NewsArticle[]>> {
    return apiClient.getList<NewsArticle>('/news/');
  },

  async getArticle(slug: string): Promise<ApiResponse<NewsArticle>> {
    return apiClient.get<NewsArticle>(`/news/${encodeURIComponent(slug)}/`);
  },
};
