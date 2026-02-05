import { useCallback, useEffect, useState } from 'react';
import type { Habit } from '@/libs/types/habit.types';
import { habitService } from '@/services/api';

export const useHabits = () => {
const [habits, setHabits] = useState<Habit[]>([]);
const [loading, setLoading] = useState(false);


const fetchHabits = useCallback(async () => {
setLoading(true);
const data = await habitService.getHabits();
setHabits(data);
setLoading(false);
}, []);


useEffect(() => {
fetchHabits();
}, [fetchHabits]);


return { habits, loading, refetch: fetchHabits };
};