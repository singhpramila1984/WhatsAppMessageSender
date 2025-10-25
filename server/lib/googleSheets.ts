import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-sheet',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Google Sheet not connected');
  }
  return accessToken;
}

export async function getUncachableGoogleSheetClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.sheets({ version: 'v4', auth: oauth2Client });
}

export async function fetchSheetData(sheetUrl: string): Promise<{
  sheetId: string;
  sheetName: string;
  contacts: Array<{ name: string; number: string }>;
}> {
  const sheetIdMatch = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (!sheetIdMatch) {
    throw new Error('Invalid Google Sheet URL');
  }

  const sheetId = sheetIdMatch[1];
  const sheets = await getUncachableGoogleSheetClient();

  const metadata = await sheets.spreadsheets.get({
    spreadsheetId: sheetId,
  });

  const sheetName = metadata.data.sheets?.[0]?.properties?.title || 'Sheet1';

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${sheetName}!A:B`,
  });

  const rows = response.data.values || [];
  
  if (rows.length < 2) {
    throw new Error('Sheet must contain at least a header row and one data row');
  }

  const headers = rows[0].map(h => h.toString().toLowerCase());
  const nameIndex = headers.findIndex(h => h.includes('name'));
  const numberIndex = headers.findIndex(h => h.includes('number') || h.includes('phone'));

  if (nameIndex === -1 || numberIndex === -1) {
    throw new Error('Sheet must contain "name" and "number" columns');
  }

  const contacts = rows.slice(1).map(row => ({
    name: row[nameIndex]?.toString() || '',
    number: row[numberIndex]?.toString() || '',
  })).filter(contact => contact.name && contact.number);

  return {
    sheetId,
    sheetName: metadata.data.properties?.title || sheetName,
    contacts,
  };
}
