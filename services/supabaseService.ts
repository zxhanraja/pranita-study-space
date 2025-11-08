

import { Collection, Document, GamificationStats } from '../types';
import { supabase } from './supabase';

const logError = (context: string, error: any) => {
    console.error(`[Supabase Error] ${context}:`, JSON.stringify(error, null, 2));
}

export const getCollection = async <T extends Document,>(collectionId: Collection): Promise<T[]> => {
  const { data, error } = await supabase
    .from(collectionId)
    .select('*');
    
  if (error) {
    logError(`Fetching ${collectionId}`, error);
    throw error;
  }
  return data as T[];
};

export const addDocument = async <T extends Document,>(collectionId: Collection, docData: Omit<T, 'id' | 'createdAt'>): Promise<T> => {
  const { data, error } = await supabase
    .from(collectionId)
    .insert([docData as any])
    .select()
    .single();

  if (error) {
    logError(`Adding to ${collectionId}`, error);
    throw error;
  }
  return data as T;
};

export const updateDocument = async <T extends Document,>(collectionId: Collection, documentId: string, updates: Partial<T>): Promise<T> => {
  const { data, error } = await supabase
    .from(collectionId)
    .update(updates)
    .eq('id', documentId)
    .select()
    .single();

  if (error) {
    logError(`Updating in ${collectionId}`, error);
    throw error;
  }
  return data as T;
};

export const deleteDocument = async (collectionId: Collection, documentId: string): Promise<void> => {
  const { error } = await supabase
    .from(collectionId)
    .delete()
    .eq('id', documentId);

  if (error) {
    logError(`Deleting from ${collectionId}`, error);
    throw error;
  }
};

// --- File Storage ---
const RESOURCES_BUCKET = 'resources';
const AVATARS_BUCKET = 'avatars';

export const uploadFile = async (file: File): Promise<{ publicUrl: string, path: string }> => {
    const filePath = `public/${Date.now()}_${file.name}`;
    const { error: uploadError } = await supabase.storage
        .from(RESOURCES_BUCKET)
        .upload(filePath, file);

    if (uploadError) {
        logError('Uploading file', uploadError);
        throw uploadError;
    }

    const { data } = supabase.storage
        .from(RESOURCES_BUCKET)
        .getPublicUrl(filePath);

    return { publicUrl: data.publicUrl, path: filePath };
};

export const deleteFile = async (filePath: string): Promise<void> => {
    const { error } = await supabase.storage
        .from(RESOURCES_BUCKET)
        .remove([filePath]);
    
    if (error) {
        logError('Deleting file', error);
        throw error;
    }
};

export const uploadAvatar = async (file: File): Promise<{ publicUrl: string }> => {
    const filePath = `public/${Date.now()}_${file.name}`;
    const { error: uploadError } = await supabase.storage
        .from(AVATARS_BUCKET)
        .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true, // Overwrite if file with same name exists
        });

    if (uploadError) {
        logError('Uploading avatar', uploadError);
        throw uploadError;
    }
    
    const { data } = supabase.storage
        .from(AVATARS_BUCKET)
        .getPublicUrl(filePath);

    return { publicUrl: data.publicUrl };
};


// --- Gamification ---
const GAMIFICATION_USER_ID = 'pranita';

export const getGamificationStats = async (): Promise<GamificationStats | null> => {
    const { data, error } = await supabase
        .from('gamification_stats')
        .select('*')
        .eq('user_id', GAMIFICATION_USER_ID)
        .single();
    
    if (error) {
        if (error.code === 'PGRST116') { // Code for "No rows found"
            return null;
        }
        logError('Fetching gamification stats', error);
        throw error;
    }
    return data as GamificationStats;
}

export const createGamificationStats = async (): Promise<GamificationStats> => {
    const defaultStats = {
        user_id: GAMIFICATION_USER_ID,
        tasksCompleted: 0,
        name: 'Pranita',
    };
    const { data, error } = await supabase
        .from('gamification_stats')
        .insert(defaultStats)
        .select()
        .single();
    
    if (error) {
        logError('Creating gamification stats', error);
        throw error;
    }
    return data as GamificationStats;
}

export const updateGamificationStats = async (stats: Partial<GamificationStats>): Promise<GamificationStats> => {
    const { data, error } = await supabase
        .from('gamification_stats')
        .update(stats)
        .eq('user_id', GAMIFICATION_USER_ID)
        .select()
        .single();
    
    if (error) {
        logError('Updating gamification stats', error);
        throw error;
    }
    return data as GamificationStats;
}