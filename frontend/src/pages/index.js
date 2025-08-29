import { useState, useEffect } from "react";
import {
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Typography,
  Fab,
  AppBar,
  Toolbar,
  Divider,
  CircularProgress,
} from "@mui/material";
import { Add as AddIcon, AutoAwesome as AIIcon } from "@mui/icons-material";
import ComposeEmailDialog from "../components/ComposeEmailDialog";
import { fetchEmails as fetchEmailsAPI } from "../api/emails";

const DRAWER_WIDTH = 320;

export default function Home() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    try {
      const data = await fetchEmailsAPI();
      setEmails(data);

      if (data.length > 0 && !selectedEmail) {
        setSelectedEmail(data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch emails:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSaved = (newEmail) => {
    setEmails((prev) => [newEmail, ...prev]);
    setSelectedEmail(newEmail);
    setComposeOpen(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <AppBar
        position="fixed"
        sx={{ zIndex: 1201, backgroundColor: "#1976d2" }}
      >
        <Toolbar>
          <Typography variant="h6" component="div">
            Email App
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Email List Sidebar */}
      <Box
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          bgcolor: "background.paper",
          mt: 8,
          borderRight: "1px solid #e0e0e0",
          overflow: "auto",
          height: "calc(100vh - 64px)",
        }}
      >
        <Typography variant="h6" sx={{ p: 2, fontWeight: "bold" }}>
          Inbox
        </Typography>
        <Divider />
        <List>
          {emails.map((email) => (
            <ListItem key={email.id} disablePadding>
              <ListItemButton
                selected={selectedEmail?.id === email.id}
                onClick={() => setSelectedEmail(email)}
                sx={{
                  "&.Mui-selected": {
                    backgroundColor: "rgba(25, 118, 210, 0.08)",
                    borderRight: "3px solid #1976d2",
                  },
                }}
              >
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" noWrap>
                      {email.subject || "No Subject"}
                    </Typography>
                  }
                  secondary={
                    <>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                      >
                        To: {email.to}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(email.created_at)}
                      </Typography>
                    </>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
          {emails.length === 0 && (
            <ListItem>
              <ListItemText
                primary="No emails yet"
                secondary="Click the + button to compose your first email"
              />
            </ListItem>
          )}
        </List>
      </Box>

      {/* Email Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: "white",
          mt: 8,
          height: "calc(100vh - 64px)",
        }}
      >
        {selectedEmail ? (
          <Box
            sx={{ p: 3, height: "100%", overflow: "auto", bgcolor: "white" }}
          >
            <Typography variant="h5" gutterBottom>
              {selectedEmail.subject || "No Subject"}
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>To:</strong> {selectedEmail.to}
              </Typography>
              {selectedEmail.cc && (
                <Typography variant="body2" color="text.secondary">
                  <strong>CC:</strong> {selectedEmail.cc}
                </Typography>
              )}
              {selectedEmail.bcc && (
                <Typography variant="body2" color="text.secondary">
                  <strong>BCC:</strong> {selectedEmail.bcc}
                </Typography>
              )}
              <Typography variant="body2" color="text.secondary">
                <strong>Date:</strong> {formatDate(selectedEmail.created_at)}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
              {selectedEmail.body}
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              p: 3,
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "white",
            }}
          >
            <Typography variant="h6" color="text.secondary">
              Select an email to view its contents
            </Typography>
          </Box>
        )}
      </Box>

      {/* Compose Button */}
      <Fab
        color="primary"
        aria-label="compose"
        sx={{ position: "fixed", bottom: 16, right: 16, zIndex: 1000 }}
        onClick={() => setComposeOpen(true)}
      >
        <AddIcon />
      </Fab>

      {/* Compose Email Dialog */}
      <ComposeEmailDialog
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        onEmailSaved={handleEmailSaved}
      />
    </Box>
  );
}
