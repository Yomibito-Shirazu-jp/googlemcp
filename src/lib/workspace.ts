import { getAccessToken } from './auth';

export const exportToDocs = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  // 1. Create a new document using Docs API
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `名刺: ${contact.name}`,
    }),
  });

  if (!createRes.ok) {
    throw new Error('Failed to create document');
  }

  const doc = await createRes.json();
  const documentId = doc.documentId;

  // 2. Add content to the document
  const content = `
名前: ${contact.name || ''}
会社: ${contact.company || ''}
部署: ${contact.department || ''}
役職: ${contact.title || ''}
メールアドレス: ${contact.email || ''}
電話番号: ${contact.phone || ''}
住所: ${contact.address || ''}
ウェブサイト: ${contact.website || ''}
  `.trim();

  const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: content,
          },
        },
      ],
    }),
  });

  if (!updateRes.ok) {
    throw new Error('Failed to update document content');
  }

  return documentId;
};

export const scheduleMeeting = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  // Next week, same time
  const start = new Date();
  start.setDate(start.getDate() + 7);
  start.setHours(10, 0, 0, 0); // 10:00 AM
  
  const end = new Date(start);
  end.setHours(11, 0, 0, 0); // 11:00 AM

  const body: any = {
    summary: `${contact.name}様との打ち合わせ`,
    start: {
      dateTime: start.toISOString(),
    },
    end: {
      dateTime: end.toISOString(),
    },
  };

  if (contact.email) {
    body.attendees = [{ email: contact.email }];
  }

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error('Failed to create event');
  }

  const event = await res.json();
  return event.htmlLink;
};

export const exportToDrive = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const content = `名前: ${contact.name}\n会社: ${contact.company || ''}\n部署: ${contact.department || ''}\n役職: ${contact.title || ''}\n電話: ${contact.phone || ''}\nメール: ${contact.email || ''}`;

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=media', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body: content,
  });

  if (!res.ok) throw new Error('Failed to upload to Drive');
  const file = await res.json();

  const metaRes = await fetch(`https://www.googleapis.com/drive/v3/files/${file.id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: `名刺データ_${contact.name || 'unknown'}.txt`,
    }),
  });

  if (!metaRes.ok) throw new Error('Failed to update file metadata on Drive');
  return file.id;
};

export const exportToSheets = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: `名刺リスト: ${contact.name}`,
      },
    }),
  });

  if (!createRes.ok) throw new Error('Failed to create spreadsheet');
  const spreadsheet = await createRes.json();
  const spreadsheetId = spreadsheet.spreadsheetId;

  const updateRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [
        ['名前', '会社名', '部署', '役職', 'メール', '電話番号'],
        [contact.name, contact.company || '', contact.department || '', contact.title || '', contact.email || '', contact.phone || '']
      ]
    }),
  });

  if (!updateRes.ok) throw new Error('Failed to update spreadsheet');

  return spreadsheet.spreadsheetUrl;
};

export const exportToSlides = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `${contact.name}様 プロファイル`,
    }),
  });

  if (!createRes.ok) throw new Error('Failed to create presentation');
  const presentation = await createRes.json();
  const presentationId = presentation.presentationId;

  // Simple title update
  const updateRes = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          createSlide: {
            objectId: 'slide1',
            slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' }
          }
        }
      ]
    }),
  });

  if (!updateRes.ok) throw new Error('Failed to update presentation');
  
  return `https://docs.google.com/presentation/d/${presentationId}`;
};

export const createFollowupTask = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const taskListRes = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!taskListRes.ok) throw new Error('Failed to fetch task lists');
  const taskLists = await taskListRes.json();
  const defaultList = taskLists.items?.[0]?.id;
  if (!defaultList) throw new Error('No task list found');

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 3);

  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${defaultList}/tasks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `${contact.name}様へフォローアップ連絡`,
      notes: `${contact.company || ''} ${contact.phone || ''} ${contact.email || ''}`,
      due: dueDate.toISOString(),
    }),
  });

  if (!res.ok) throw new Error('Failed to create task');
  const taskData = await res.json();
  return taskData.id;
};

export const createMeetSpace = async (): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch('https://meet.googleapis.com/v2/spaces', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Meet API error:', errText);
    throw new Error('Failed to create Meet space');
  }
  
  const data = await res.json();
  return data.meetingUri;
};

export const createDraftEmail = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  if (!contact.email) throw new Error('No email address provided');

  const messageText = [
    `To: ${contact.email}`,
    'Subject: ご挨拶',
    '',
    `${contact.company || ''}`,
    `${contact.name || ''} 様`,
    '',
    'お世話になっております。',
    '',
  ].join('\n');

  const encodedMessage = btoa(unescape(encodeURIComponent(messageText))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: {
        raw: encodedMessage,
      },
    }),
  });

  if (!res.ok) throw new Error('Failed to create draft email');
  const data = await res.json();
  return data.id;
};

export const exportToContacts = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const names = [{ givenName: contact.name || '' }];
  const emailAddresses = contact.email ? [{ value: contact.email }] : undefined;
  const phoneNumbers = contact.phone ? [{ value: contact.phone }] : undefined;
  const organizations = contact.company ? [{ name: contact.company, title: contact.title || '', department: contact.department || '' }] : undefined;

  const res = await fetch('https://people.googleapis.com/v1/people:createContact', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ names, emailAddresses, phoneNumbers, organizations }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('People API error:', errText);
    throw new Error('Failed to create contact');
  }

  const data = await res.json();
  const resourceName = data.resourceName; // e.g. "people/c12345"
  const personId = resourceName?.split('/')[1] || '';
  return `https://contacts.google.com/person/${personId}`;
};

export const createKeepNote = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const content = `会社: ${contact.company || ''}\n部署: ${contact.department || ''}\n役職: ${contact.title || ''}\n電話: ${contact.phone || ''}\nメール: ${contact.email || ''}`;

  const res = await fetch('https://keep.googleapis.com/v1/notes', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `${contact.name}様 打ち合わせメモ`,
      body: { text: { text: content } }
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Keep API error:', errText);
    throw new Error('Failed to create Keep note');
  }

  const data = await res.json();
  // Keep API does not provide a direct URL to the note usually, but we can link to Keep
  return 'https://keep.google.com/';
};

export const createContactForm = async (contact: any): Promise<string | null> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  // Create a new Form
  const res = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: `${contact.company || ''} ${contact.name}様 アンケート`,
        documentTitle: `${contact.name}様 アンケート`
      }
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Forms API error:', errText);
    throw new Error('Failed to create Google Form');
  }

  const data = await res.json();
  return `https://docs.google.com/forms/d/${data.formId}/edit`;
};
export const sendChatNotification = async (contact: any): Promise<boolean> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const spacesRes = await fetch('https://chat.googleapis.com/v1/spaces', {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (!spacesRes.ok) throw new Error('Failed to fetch chat spaces');
  const spacesData = await spacesRes.json();
  const spaces = spacesData.spaces || [];

  let targetSpace = spaces.find((s: any) => s.type === 'SPACE');
  if (!targetSpace && spaces.length > 0) {
    targetSpace = spaces[0];
  }

  if (!targetSpace) {
      throw new Error('No accessible Google Chat space found. Please ensure you are a member of at least one space.');
  }

  const messageRes = await fetch(`https://chat.googleapis.com/v1/${targetSpace.name}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: `新しい名刺が登録されました: ${contact.name} (${contact.company || '会社名なし'})`
    })
  });

  if (!messageRes.ok) throw new Error('Failed to send chat message');
  return true;
};
