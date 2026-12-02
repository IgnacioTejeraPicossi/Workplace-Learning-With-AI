# MCP Testing Guide for J-messages Analyzer

This guide explains how to test the MCP endpoint `analyze_j_melding` with a real J-melding from an accessible URL.

## Architecture: MCP Server Integration with J-messages Analyzer

The following diagram shows how the MCP Server connects and interacts with all the operations available in the J-messages Analyzer module:

```mermaid
flowchart TB
    subgraph External["External Clients"]
        Claude["Claude Desktop (MCP Client)"]
        Postman["Postman (MCP Testing)"]
        Enonic["Enonic CMS (Future)"]
    end
    
    subgraph MCP["MCP Server Layer"]
        Bridge["Bridge Server<br/>mcp_bridge_server.py<br/>STDIO to HTTP"]
        Manifest["/api/mcp/manifest<br/>Tool Discovery"]
        MCPAnalyze["/api/mcp/j-messages/analyze<br/>MCP Endpoint"]
    end
    
    subgraph Backend["J-messages Analyzer Backend"]
        APIAnalyze["/api/j-messages/analyze<br/>Upload and Analyze"]
        APIList["/api/j-messages/list<br/>List and Filter"]
        APIGet["/api/j-messages/:id<br/>Get Single Document"]
        APIUpdate["/api/j-messages/:id<br/>Update Document"]
        APIDelete["/api/j-messages/:id<br/>Delete Document"]
        APIExport["/api/j-messages/export<br/>Export DOCX/MD/PDF"]
    end
    
    subgraph Storage["Data Storage"]
        MongoDB[("MongoDB<br/>j_messages collection")]
    end
    
    subgraph Processing["Analysis Pipeline"]
        Parse["DOCX/PDF Parser"]
        TOC["TOC Generator"]
        LLM["LLM Metadata Extraction"]
        HTML["HTML Generator"]
    end
    
    subgraph Frontend["Web Application"]
        Analyzer["J-messages Analyzer<br/>Upload UI"]
        Library["J-messages Library<br/>Browse/Manage"]
        PromptMgr["Prompt Manager<br/>Customize AI"]
    end
    
    Claude -->|STDIO| Bridge
    Postman -->|STDIO| Bridge
    Enonic -.->|HTTP future| MCPAnalyze
    
    Bridge --> Manifest
    Bridge --> MCPAnalyze
    Manifest -->|Return tools| Bridge
    
    MCPAnalyze -->|Download and forward| APIAnalyze
    Bridge -.->|Future list| APIList
    
    APIAnalyze --> Parse
    Parse --> TOC
    Parse --> LLM
    TOC --> HTML
    LLM --> HTML
    HTML --> MongoDB
    
    APIList --> MongoDB
    APIGet --> MongoDB
    APIUpdate --> MongoDB
    APIDelete --> MongoDB
    APIExport --> MongoDB
    
    Analyzer --> APIAnalyze
    Library --> APIList
    Library --> APIGet
    Library --> APIUpdate
    Library --> APIDelete
    Library --> APIExport
    Analyzer --> PromptMgr
    PromptMgr -.->|Configure| LLM
    
    style External fill:#e3f2fd
    style MCP fill:#fff3e0
    style Backend fill:#f3e5f5
    style Storage fill:#e8f5e9
    style Processing fill:#fce4ec
    style Frontend fill:#f1f8e9
```

### MCP Server Operations

The MCP Server exposes the following tools through the Model Context Protocol:

#### 1. **analyze_j_melding** (Currently Implemented)
- **Purpose**: Analyze a J-melding document from a URL
- **Input**: 
  - `file_url` (required): HTTPS URL to .docx or .pdf file
  - `summary_length` (optional): none|short|medium|long
- **Process**:
  1. Downloads file from URL
  2. Forwards to `/api/j-messages/analyze`
  3. Backend parses document (DOCX/PDF)
  4. LLM extracts metadata (id, title, status, dates, categories)
  5. Generates TOC from headings (H1/H2/H3)
  6. Creates HTML body with anchors
  7. Optionally generates AI summary
  8. Saves to MongoDB
- **Output**: Complete analysis JSON with metadata, TOC, HTML, and optional summary

#### 2. **list_j_meldinger** (Currently Implemented)
- **Purpose**: List all analyzed J-meldinger from the library
- **Input** (all optional):
  - `status`: Filter by status (e.g., "Gjeldende", "Utgått")
  - `category`: Filter by category
  - `search`: Search in title, j_id, or content
- **Process**:
  1. Queries MongoDB j_messages collection
  2. Applies filters and search
  3. Returns paginated results
- **Output**: Array of J-meldinger with metadata

#### 3. **get_j_melding** (Future)
- **Purpose**: Retrieve a specific J-melding by ID
- **Input**: `j_id` (e.g., "J-195-2025")
- **Output**: Complete document with metadata, TOC, and HTML

#### 4. **update_j_melding_metadata** (Future)
- **Purpose**: Update metadata of an existing J-melding
- **Input**: `j_id` + fields to update
- **Output**: Updated document

#### 5. **export_j_melding** (Future)
- **Purpose**: Export J-melding in different formats
- **Input**: 
  - `j_id`: Document ID
  - `format`: docx|md|pdf
- **Output**: Download URL or file bytes

### Integration Points

**Web App → Backend:**
- Direct HTTP calls from React frontend
- Full CRUD operations on J-meldinger
- Real-time prompt customization
- Interactive UI for document management

**MCP Server → Backend:**
- Bridge translates MCP protocol to HTTP
- Reuses existing analysis pipeline
- Shares API configuration (ItemAI/OpenRouter/OpenAI)
- Same MongoDB storage

**External Clients → MCP Server:**
- Claude Desktop: Natural language document analysis
- Postman: Structured testing and automation
- Enonic CMS: Future integration for Fiskeridirektoratet
- Any MCP-compatible tool

### Data Flow Example

**Analyze Document Flow:**
```
Claude Desktop → "Analyze this J-melding: [URL]"
    ↓ (STDIO)
Bridge Server → tools/call(analyze_j_melding, {file_url})
    ↓ (HTTP GET)
Test File Server → Returns .docx bytes
    ↓
Bridge → POST /api/mcp/j-messages/analyze
    ↓
Backend → Parse → LLM → TOC → HTML → MongoDB
    ↓
Response → {id, title, status, toc, body_html, summary}
    ↓ (STDIO)
Claude Desktop → "I've analyzed the J-melding: [Summary]"
```

**List Documents Flow:**
```
Postman → tools/call(list_j_meldinger, {status: "Gjeldende"})
    ↓ (STDIO)
Bridge → GET /api/j-messages/list?status=Gjeldende
    ↓
MongoDB → Query j_messages collection
    ↓
Response → {items: [...], total: 10}
    ↓ (STDIO)
Postman → Display list of 10 documents
```

## API Configuration Integration

The MCP Server now supports using the same API configuration as the web app. This means you can configure ItemAI, OpenRouter, or OpenAI in the "API Config" module, and the MCP Server will automatically use that configuration.

### How It Works

1. **Save Configuration**: When you save API configuration in the "API Config" module, it's stored:
   - In your browser's localStorage (for web app use)
   - On the server in `api_config.json` (for MCP Server use)

2. **MCP Server Priority**: When the MCP Server receives a request, it uses configuration in this order:
   - **First**: Request headers (if provided by the client)
   - **Second**: Saved server config (`api_config.json`)
   - **Third**: Environment variables (`.env` file)

3. **Benefits**:
   - No need to pass API keys in every MCP request
   - Consistent configuration across web app and MCP Server
   - Easy to switch between providers (ItemAI, OpenRouter, OpenAI)

### Testing with Saved Configuration

If you've saved your API configuration in the "API Config" module, you can test the MCP endpoint **without passing headers**. The MCP Server will automatically use the saved configuration.

**Important**: If you pass headers like `x-api-provider` or `x-openai-key` in your request, those headers will take priority over the saved configuration.

#### PowerShell Example (without headers - uses saved config):

```powershell
$body = @{
    file_url = "http://localhost:8888/docs/j-melding-test.docx"
    summary_length = "medium"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/mcp/j-messages/analyze" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

#### PowerShell Example (with headers - overrides saved config):

```powershell
# This will use OpenAI even if you saved ItemAI in API Config
$body = @{
    file_url = "http://localhost:8888/docs/j-melding-test.docx"
    summary_length = "medium"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/mcp/j-messages/analyze" `
    -Method POST `
    -ContentType "application/json" `
    -Headers @{
        "x-api-provider" = "openai"
        "x-openai-key" = "tu-api-key-aqui"
    } `
    -Body $body
```

**To use your saved ItemAI configuration**, simply remove the `-Headers` parameter from your PowerShell command.

---

## Option 1: Local HTTP Server (Recommended for Development)

### Step 1: Place your J-melding file
Place your `.docx` or `.pdf` file in the project root or in an accessible folder.

### Step 2: Start the test server
```bash
# From the project root
python backend/test_mcp_server.py
```

The server will be available at `http://localhost:8888`

### Step 3: Test the MCP endpoint
```bash
# Example: if your file is in docs/j-melding-195-2025.docx
curl -X POST http://localhost:8000/api/mcp/j-messages/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-provider: openai" \
  -H "x-openai-key: your-api-key" \
  -d '{
    "file_url": "http://localhost:8888/docs/j-melding-195-2025.docx",
    "summary_length": "medium"
  }'
```

## Option 2: Use a Temporary Hosting Service

### A) GitHub Gists (for small files)
1. Upload your `.docx` to GitHub Gist
2. Get the direct link: `https://gist.githubusercontent.com/user/gist-id/raw/filename.docx`
3. Use that URL in the MCP endpoint

### B) Google Drive (with direct link)
1. Upload the file to Google Drive
2. Share with "Anyone with the link"
3. Get the file ID from the URL
4. Use: `https://drive.google.com/uc?export=download&id=FILE_ID`

**Note**: Google Drive may require authentication, better to use another option.

### C) Dropbox (direct link)
1. Upload the file to Dropbox
2. Create a shared link
3. Replace `www.dropbox.com` with `dl.dropboxusercontent.com` in the URL
4. Use that URL

### D) File Sharing Services
- **Transfer.sh**: `curl --upload-file j-melding.docx https://transfer.sh/j-melding.docx`
- **0x0.st**: Similar to transfer.sh
- **File.io**: Temporary (deleted after download)

## Option 3: Use ngrok to Expose Locally

If you have the file on your local machine:

```bash
# 1. Install ngrok (if you don't have it)
# https://ngrok.com/download

# 2. Start a simple HTTP server
python -m http.server 8888

# 3. In another terminal, expose with ngrok
ngrok http 8888

# 4. Use the ngrok URL (e.g., https://abc123.ngrok.io/j-melding.docx)
curl -X POST http://localhost:8000/api/mcp/j-messages/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "file_url": "https://abc123.ngrok.io/j-melding.docx"
  }'
```

## Option 4: Test from Frontend (UI)

You can create a simple interface in the frontend to test:

```javascript
// In the frontend, create a test component
const testMCPAnalyze = async (fileUrl) => {
  const response = await fetch('http://localhost:8000/api/mcp/j-messages/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-provider': localStorage.getItem('apiProvider') || 'openai',
      'x-openai-key': localStorage.getItem('openaiApiKey') || ''
    },
    body: JSON.stringify({
      file_url: fileUrl,
      summary_length: 'medium'
    })
  });
  
  const result = await response.json();
  console.log('MCP Analysis Result:', result);
  return result;
};

// Usage:
testMCPAnalyze('http://localhost:8888/docs/j-melding.docx');
```

## Result Verification

The endpoint should return a JSON with:
```json
{
  "id": "J-195-2025",
  "title": "Forskrift om...",
  "status": "Gjeldende",
  "valid_from": "2025-10-08",
  "valid_to": "2025-12-31",
  "replaces": "J-169-2025",
  "categories": ["Sør for 62° N", "Pelagisk fisk"],
  "toc": [...],
  "body_html": "<h1>...</h1>...",
  "summary": "..." // if summary_length != "none"
}
```

## Troubleshooting

### Error: "Failed to download file from URL"
- Verify that the URL is accessible from the backend
- Test the URL directly in the browser
- Make sure the file server is running

### Error: "Request timeout"
- The file may be too large
- Increase the timeout in `backend/routers/agentops/__init__.py` (currently 60 seconds)

### Error: "Analyzer API failed"
- Verify that the main backend is running at `http://localhost:8000`
- Check the backend logs for more details
- Make sure you have the correct API key configured

## Complete Example with cURL

```bash
# 1. Make sure the backend is running
# 2. Start the test server (in another terminal)
python backend/test_mcp_server.py

# 3. In another terminal, test the endpoint
curl -X POST http://localhost:8000/api/mcp/j-messages/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-provider: openai" \
  -H "x-openai-key: sk-..." \
  -d '{
    "file_url": "http://localhost:8888/docs/j-melding-195-2025.docx",
    "summary_length": "medium"
  }' | jq

# If you don't have jq, you can use python to format:
curl ... | python -m json.tool
```

## Next Steps

Once it works with local files, you can:
1. Upload files to a production server
2. Integrate with Enonic CMS using the MCP protocol
3. Configure authentication if needed for protected URLs

---

## Appendix: Enonic 'Red Cross' agent tools (read-only)

The same `mcp_bridge_server.py` bridge now also exposes the **Enonic 'Red Cross'**
agent's grounded testing catalog + knowledge base as MCP tools, so external MCP
clients (Claude Desktop, Cursor, ChatGPT) can query the same cited data the in-app
agent uses. All three are **GET / read-only**: they never mutate content and never
touch the live Enonic instance — they read WLWAI's own seeded catalog and curated KB.

Discover them in the manifest under the server id `enonic-red-cross`
(`GET /api/mcp/manifest`), or via `tools/list` through the bridge.

| Tool | Arguments | HTTP endpoint | Returns |
|------|-----------|---------------|---------|
| `redcross_test_catalog` | `query?`, `persona?` (Sluttbruker/Redaktør), `result?` (pass/fail/partial/blocked/planned), `sprint?` (e.g. `8`) | `GET /api/enonic-red-cross/test-catalog` | Matching executed cases + known sprints |
| `redcross_retrieve` | `query` (required) | `GET /api/enonic-red-cross/retrieve` | The KB chunks + catalog cases the agent would cite (each epistemically tagged). A retrieval preview, **not** a generated answer |
| `redcross_case` | `case_id` (required, e.g. `32334`) | `GET /api/enonic-red-cross/case/{case_id}` | Every catalog entry for that exact id (a case may span several sprint suites) |

Quick check (backend running on :8000):

```bash
curl "http://localhost:8000/api/enonic-red-cross/test-catalog?sprint=8&result=fail" | python -m json.tool
curl "http://localhost:8000/api/enonic-red-cross/case/32334" | python -m json.tool
```

> Note: the internal `compliance` / `productivity` manifests are intentionally **not**
> surfaced by the bridge's `tools/list` (they share generic names and are not meant
> for desktop use). Only `j-messages` and `enonic-red-cross` tools are exposed.
