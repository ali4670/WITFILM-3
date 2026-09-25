import { Client, Databases,Query,ID } from 'appwrite';
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1') // Your Appwrite endpoint
    .setProject(PROJECT_ID); // Your project ID

const database = new Databases(client);

export const updateSearchcount = async (searchTerm, movie) => {
  try{
    const result = await database.listDocuments(
      DATABASE_ID,
      COLLECTION_ID,
      [Query.equal('searchTerm', searchTerm)]
    );
    console.log('Search count updated:', result);

    if(result.documents.length > 0){
        const documentId = result.documents[0].$id;
        const updatedCount = result.documents[0].count + 1;
        await database.updateDocument(DATABASE_ID, COLLECTION_ID, documentId, { count: updatedCount });
        console.log('Search count incremented:', updatedCount);
    }else{
        await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), { searchTerm, count: 1 , movie_id: movie.id, movie_title: movie.title, movie_poster: 'https://image.tmdb.org/t/p/w500${movie.poster_path}' });
        console.log('New search term added with count 1');
    }
  }catch(error){
    console.error('Error updating search count:', error);
  }
}
