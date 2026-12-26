const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add state variables below notifications
content = content.replace(
  /const \[notifications, setNotifications\] = useState<Notification\[\]>\(\[\]\);/,
  `const [notifications, setNotifications] = useState<Notification[]>([]);
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);`
);

// 2. Add data fetching logic inside a useEffect, maybe below the auth state listener
const fetchDataStr = `
  useEffect(() => {
    if (!activeUser) return;
    const fetchAllData = async () => {
      try {
        const { data: reqs } = await supabase.from('pickup_requests').select('*').order('created_at', { ascending: false });
        if (reqs) setRequests(reqs as any);

        const { data: profs } = await supabase.from('profiles').select('*');
        if (profs) setAllProfiles(profs);

        const { data: vends } = await supabase.from('vendors').select('*');
        if (vends) setVendors(vends);

        const { data: notifs } = await supabase.from('notifications').select('*').eq('user_id', activeUser.id).order('created_at', { ascending: false });
        if (notifs) setNotifications(notifs);
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };
    fetchAllData();
    
    // Set up basic realtime subscription
    const channel = supabase.channel('public-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pickup_requests' }, payload => {
        fetchAllData();
      })
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeUser]);
`;

// Insert the fetchDataStr right before handleLoginSubmit
content = content.replace(
  /const handleLoginSubmit = async/,
  `${fetchDataStr}\n\n  const handleLoginSubmit = async`
);

// 3. Update the handleCreatePickupRequest to append the new request locally so UI updates instantly
content = content.replace(
  /if \(error\) triggerToast\("Error booking: " \+ error\.message, "warning"\);/,
  `if (error) {
      triggerToast("Error booking: " + error.message, "warning");
    } else {
      triggerToast("Pickup request scheduled successfully!", "success");
      // UI will update automatically via the realtime subscription, but we can also do it locally:
      setRequests(prev => [{
        id: reqId, customer_id: activeUser.id, status: 'pending', created_at: new Date().toISOString(), ...payload
      } as any, ...prev]);
    }`
);

// 4. Update the routes to pass the dynamic state instead of []
// Replace `requests={[]}` with `requests={requests}`
content = content.replace(/requests=\{\[\]\}/g, 'requests={requests}');

// Replace `allProfiles={[]}` with `allProfiles={allProfiles}`
content = content.replace(/allProfiles=\{\[\]\}/g, 'allProfiles={allProfiles}');

// Replace `notifications={[]}` with `notifications={notifications}`
content = content.replace(/notifications=\{\[\]\}/g, 'notifications={notifications}');

// 5. Update BookPage `db={{ requests: [], vendors: [], profiles: [] } as any}`
content = content.replace(
  /db=\{\{ requests: \[\], vendors: \[\], profiles: \[\] \} as any\}/g,
  'db={{ requests, vendors, profiles: allProfiles }}'
);

fs.writeFileSync('src/App.tsx', content);
console.log('App.tsx updated to fetch and use Supabase data.');
