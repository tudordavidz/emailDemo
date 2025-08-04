import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
} from "@mui/material";
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import { useDebounce } from "../hooks/useDebounce";

const API_BASE_URL = "http://localhost:3001/api";

export default function Home() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeForm, setComposeForm] = useState({
    to: "",
    cc: "",
    bcc: "",
    subject: "",
    body: "",
  });

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchEmails = useCallback(async (search = "") => {
    try {
      const url = search
        ? `${API_BASE_URL}/emails/search?q=${encodeURIComponent(search)}`
        : `${API_BASE_URL}/emails`;
      const response = await fetch(url);
      const data = await response.json();
      setEmails(data.emails || []);
    } catch (error) {
      console.error("Failed to fetch emails:", error);
    }
  }, []);

  const fetchEmailById = useCallback(async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/emails/${id}`);
      const data = await response.json();
      setSelectedEmail(data.email);
    } catch (error) {
      console.error("Failed to fetch email:", error);
    }
  }, []);

  const createEmail = async (emailData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/emails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailData),
      });
      const data = await response.json();
      if (data.email) {
        setEmails((prev) => [data.email, ...prev]);
        setIsComposeOpen(false);
        setComposeForm({
          to: "",
          cc: "",
          bcc: "",
          subject: "",
          body: "",
        });
      }
    } catch (error) {
      console.error("Failed to create email:", error);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  useEffect(() => {
    fetchEmails(debouncedSearchTerm);
  }, [debouncedSearchTerm, fetchEmails]);

  const handleEmailClick = (email) => {
    setSelectedEmail(email);
  };

  const handleComposeSubmit = (e) => {
    e.preventDefault();
    createEmail(composeForm);
  };

  const handleNewEmail = () => {
    setComposeForm({
      to: "",
      cc: "",
      bcc: "",
      subject: "",
      body: "",
    });
    setIsComposeOpen(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const truncateText = (text, maxLength = 50) => {
    return text.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
  };

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: 350,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 350,
            boxSizing: "border-box",
            borderRight: "1px solid #e0e0e0",
            backgroundColor: "#fafafa",
          },
        }}
      >
        <Box
          sx={{
            p: 3,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              mb: 3,
              fontWeight: 600,
              color: "#1a1a1a",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            📧 Emails
          </Typography>

          {/* Search Bar */}
          <TextField
            fullWidth
            placeholder="Search emails..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
              ),
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                backgroundColor: "#ffffff",
                "&:hover": {
                  backgroundColor: "#f8f8f8",
                },
              },
            }}
          />

          {/* Email List */}
          <Box sx={{ flexGrow: 1, overflow: "auto" }}>
            <List sx={{ pt: 0 }}>
              {emails.length === 0 ? (
                <Box
                  sx={{
                    textAlign: "center",
                    py: 4,
                    color: "#999",
                  }}
                >
                  <Typography variant="body2">No emails found</Typography>
                </Box>
              ) : (
                emails.map((email) => (
                  <ListItem
                    key={email.id}
                    button
                    selected={selectedEmail?.id === email.id}
                    onClick={() => handleEmailClick(email)}
                    sx={{
                      borderBottom: "1px solid #f0f0f0",
                      borderRadius: 1,
                      mb: 0.5,
                      mx: 0.5,
                      "&:hover": {
                        backgroundColor: "#f5f5f5",
                        transform: "translateY(-1px)",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        transition: "all 0.2s ease",
                      },
                      "&.Mui-selected": {
                        backgroundColor: "#e3f2fd",
                        borderLeft: "4px solid #2196f3",
                        "&:hover": {
                          backgroundColor: "#e3f2fd",
                        },
                      },
                    }}
                  >
                    <ListItemText
                      primary={
                        <Typography
                          variant="subtitle2"
                          noWrap
                          sx={{
                            fontWeight:
                              selectedEmail?.id === email.id ? 600 : 500,
                            color:
                              selectedEmail?.id === email.id
                                ? "#1976d2"
                                : "#1a1a1a",
                          }}
                        >
                          {email.subject || "(No Subject)"}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ mt: 0.5 }}>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                            sx={{
                              fontSize: "0.875rem",
                              color: "#666",
                            }}
                          >
                            To: {email.to || "(No recipient)"}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: "#999",
                              fontSize: "0.75rem",
                            }}
                          >
                            {formatDate(email.created_at)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                ))
              )}
            </List>
          </Box>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
        {selectedEmail ? (
          <Paper
            sx={{
              m: 2,
              p: 4,
              flexGrow: 1,
              borderRadius: 2,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              backgroundColor: "#ffffff",
            }}
          >
            {/* Email Header */}
            <Box sx={{ mb: 4, pb: 3, borderBottom: "2px solid #f0f0f0" }}>
              <Typography
                variant="h4"
                gutterBottom
                sx={{
                  fontWeight: 600,
                  color: "#1a1a1a",
                  mb: 1,
                }}
              >
                {selectedEmail.subject || "(No Subject)"}
              </Typography>

              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#666",
                    fontWeight: 500,
                    minWidth: "60px",
                  }}
                >
                  From:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: "#1a1a1a",
                    fontWeight: 500,
                  }}
                >
                  you@example.com
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#666",
                    fontWeight: 500,
                    minWidth: "60px",
                  }}
                >
                  To:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: "#1a1a1a",
                    fontWeight: 500,
                  }}
                >
                  {selectedEmail.to || "(No recipient)"}
                </Typography>
              </Box>

              {selectedEmail.cc && (
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      fontWeight: 500,
                      minWidth: "60px",
                    }}
                  >
                    CC:
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#1a1a1a",
                      fontWeight: 500,
                    }}
                  >
                    {selectedEmail.cc}
                  </Typography>
                </Box>
              )}

              {selectedEmail.bcc && (
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      fontWeight: 500,
                      minWidth: "60px",
                    }}
                  >
                    BCC:
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#1a1a1a",
                      fontWeight: 500,
                    }}
                  >
                    {selectedEmail.bcc}
                  </Typography>
                </Box>
              )}

              <Box sx={{ display: "flex", alignItems: "center", mt: 2 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#666",
                    fontWeight: 500,
                    minWidth: "60px",
                  }}
                >
                  Date:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: "#1a1a1a",
                    fontWeight: 500,
                  }}
                >
                  {formatDate(selectedEmail.created_at)}
                </Typography>
              </Box>
            </Box>

            {/* Email Body */}
            <Box sx={{ pt: 2 }}>
              <Typography
                variant="body1"
                sx={{
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.6,
                  color: "#2c2c2c",
                  fontSize: "1rem",
                }}
              >
                {selectedEmail.body || "(No content)"}
              </Typography>
            </Box>

            {/* Email Footer */}
            <Box
              sx={{
                mt: 4,
                pt: 3,
                borderTop: "1px solid #f0f0f0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            ></Box>
          </Paper>
        ) : (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "text.secondary",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 300 }}>
              📧 Select an email to view
            </Typography>
            <Typography variant="body1" sx={{ color: "#999" }}>
              Choose an email from the sidebar to read its content
            </Typography>
          </Box>
        )}
      </Box>

      {/* Compose Button */}
      <Fab
        color="primary"
        aria-label="compose"
        sx={{ position: "fixed", bottom: 16, right: 16 }}
        onClick={handleNewEmail}
      >
        <AddIcon />
      </Fab>

      {/* Compose Dialog */}
      <Dialog
        open={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
          },
        }}
      >
        <DialogTitle
          sx={{
            pb: 1,
            borderBottom: "1px solid #f0f0f0",
            backgroundColor: "#fafafa",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              ✉️ Compose New Email
            </Typography>
          </Box>
        </DialogTitle>
        <form onSubmit={handleComposeSubmit}>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="To"
                  value={composeForm.to}
                  onChange={(e) =>
                    setComposeForm((prev) => ({ ...prev, to: e.target.value }))
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="CC"
                  value={composeForm.cc}
                  onChange={(e) =>
                    setComposeForm((prev) => ({ ...prev, cc: e.target.value }))
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="BCC"
                  value={composeForm.bcc}
                  onChange={(e) =>
                    setComposeForm((prev) => ({ ...prev, bcc: e.target.value }))
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Subject"
                  value={composeForm.subject}
                  onChange={(e) =>
                    setComposeForm((prev) => ({
                      ...prev,
                      subject: e.target.value,
                    }))
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Message"
                  multiline
                  rows={8}
                  value={composeForm.body}
                  onChange={(e) =>
                    setComposeForm((prev) => ({
                      ...prev,
                      body: e.target.value,
                    }))
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: "1px solid #f0f0f0",
              backgroundColor: "#fafafa",
            }}
          >
            <Button
              onClick={() => setIsComposeOpen(false)}
              sx={{
                textTransform: "none",
                fontWeight: 500,
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{
                textTransform: "none",
                fontWeight: 500,
                px: 3,
              }}
            >
              Send Email
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
