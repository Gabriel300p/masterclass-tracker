import { Client } from '@notionhq/client';

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

export const getDatabase = async (databaseId: string) => {
  if (!process.env.NOTION_API_KEY || !databaseId) {
    return [];
  }
  try {
    const response = await notion.request({
      path: `databases/${databaseId}/query`,
      method: 'post',
    }) as any; // Casting to any because of type definition issues in the current version
    return response.results;
  } catch (error) {
    console.error('Error fetching from Notion:', error);
    return [];
  }
};

export default notion;