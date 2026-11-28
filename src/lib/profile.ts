import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { AssignmentRow } from './supabase';

export interface Profile {
  display_name: string;
  grade_level: string;
  default_subject: string;
  default_type: string;
  default_tone: string;
  default_length: string;
  personal_voice: string;
}

const EMPTY_PROFILE: Profile = {
  display_name: '',
  grade_level: '',
  default_subject: 'English',
  default_type: 'essay',
  default_tone: 'balanced',
  default_length: 'medium',
  personal_voice: '',
};

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) {
      setProfile(EMPTY_PROFILE);
      setLoaded(false);
      return;
    }
    let cancelled = false;

    (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .maybeSingle();

      if (cancelled) return;
      if (!error && data) {
        setProfile({
          display_name: data.display_name ?? '',
          grade_level: data.grade_level ?? '',
          default_subject: data.default_subject ?? 'English',
          default_type: data.default_type ?? 'essay',
          default_tone: data.default_tone ?? 'balanced',
          default_length: data.default_length ?? 'medium',
          personal_voice: data.personal_voice ?? '',
        });
      } else if (!error) {
        const { data: inserted } = await supabase
          .from('profiles')
          .insert({ id: userId })
          .select('*')
          .maybeSingle();
        if (!cancelled && inserted) {
          setProfile({
            display_name: inserted.display_name ?? '',
            grade_level: inserted.grade_level ?? '',
            default_subject: inserted.default_subject ?? 'English',
            default_type: inserted.default_type ?? 'essay',
            default_tone: inserted.default_tone ?? 'balanced',
            default_length: inserted.default_length ?? 'medium',
            personal_voice: inserted.personal_voice ?? '',
          });
        }
      }
      if (!cancelled) setLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const saveProfile = useCallback(
    async (next: Profile): Promise<boolean> => {
      if (!userId) return false;
      const { error } = await supabase
        .from('profiles')
        .upsert({ id: userId, ...next });
      if (error) return false;
      setProfile(next);
      return true;
    },
    [userId]
  );

  return { profile, profileLoaded: loaded, saveProfile };
}

export async function fetchHistory(
  userId: string
): Promise<AssignmentRow[] | null> {
  const { data, error } = await supabase
    .from('assignments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return null;
  return data;
}
