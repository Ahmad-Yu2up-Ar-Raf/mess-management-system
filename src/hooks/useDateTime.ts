'use client';

import { useState, useEffect } from 'react';

export default function useDateTime() {
  const [dateTime, setDateTime] = useState<string>('');
  
  useEffect(() => {
    // Function to format the date and time
    const updateDateTime = () => {
      const now = new Date();
      
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: '2-digit',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      };
      
      const formatter = new Intl.DateTimeFormat('en-US', options);
      const formattedDate = formatter.format(now);
      
      // Convert "December 03, 2023, 9:00 AM" to "Sunday, December 03, 2023 at 9:00 AM"
      const [weekday, monthDay, yearTime] = formattedDate.split(', ');
      const [dateStr, timeStr] = yearTime.split(' at ');
      
      const formattedDateTime = `${weekday}, ${monthDay}, ${dateStr} at ${timeStr}`;
      setDateTime(formattedDateTime);
    };
    
    // Update immediately
    updateDateTime();
    
    // Update every minute
    const intervalId = setInterval(updateDateTime, 60000);
    
    // Clean up interval on unmount
    return () => clearInterval(intervalId);
  }, []);
  
  return dateTime;
}