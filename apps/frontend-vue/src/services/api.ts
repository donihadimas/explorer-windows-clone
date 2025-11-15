// Simple API service for now
// In a real app, this would use axios or fetch to make HTTP requests

class ApiService {
  async get(url: string) {
    // For now, return empty data since we're using dummy data
    // In a real implementation, this would make an actual HTTP request
    console.log(`API GET request to: ${url}`);
    return { data: [] };
  }

  async post(url: string, data?: unknown) {
    console.log(`API POST request to: ${url}`, data);
    // In a real implementation, this would return actual data from the API
    // For now, return a mock response with proper structure
    if (url.includes('/v1/folders')) {
      const folderData = data as { parentId: string | null; name: string };
      return {
        data: {
          id: `mock_${Math.random().toString(36).slice(2, 9)}`,
          name: folderData.name,
          parentId: folderData.parentId
        }
      };
    }
    return { data: {} };
  }

  async put(url: string, data?: unknown) {
    console.log(`API PUT request to: ${url}`, data);
    return { data: {} };
  }

  async delete(url: string) {
    console.log(`API DELETE request to: ${url}`);
    return { data: {} };
  }
}

export default new ApiService();