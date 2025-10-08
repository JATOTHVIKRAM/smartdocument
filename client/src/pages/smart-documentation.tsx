// import { useState, useRef, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { FileText, MessageSquare, User, Bot, Send, Upload, Plus, X, MoreVertical, LogOut } from "lucide-react";
// import FileUpload from "@/components/file-upload";
// import Navigation from "@/components/navigation";

// interface Message {
//   id: string;
//   type: "user" | "bot";
//   content: string;
//   timestamp: Date;
// }

// interface Document {
//   id: string;
//   name: string;
//   preview: string;
//   uploadDate: Date;
//   isActive: boolean;
// }

// interface ChatSession {
//   id: string;
//   title: string;
//   lastMessage: string;
//   timestamp: Date;
//   documentId: string;
// }

// export default function SmartDocumentation() {
//   const [documents, setDocuments] = useState<Document[]>([
//     {
//       id: "1",
//       name: "API Documentation",
//       preview: "How do I authenticate...",
//       uploadDate: new Date(Date.now() - 3600000),
//       isActive: true
//     },
//     {
//       id: "2", 
//       name: "User Manual",
//       preview: "Steps to install the...",
//       uploadDate: new Date(Date.now() - 7200000),
//       isActive: false
//     }
//   ]);

//   const [chatSessions, setChatSessions] = useState<ChatSession[]>([
//     {
//       id: "1",
//       title: "API Authentication Questions",
//       lastMessage: "How do I authenticate with the API?",
//       timestamp: new Date(Date.now() - 60000),
//       documentId: "1"
//     },
//     {
//       id: "2",
//       title: "Installation Process",
//       lastMessage: "What are the system requirements?",
//       timestamp: new Date(Date.now() - 3600000),
//       documentId: "2"
//     }
//   ]);

//   const [currentChatId, setCurrentChatId] = useState<string>("1");
//   const [messages, setMessages] = useState<Message[]>([
//     {
//       id: "1",
//       type: "user",
//       content: "How do I authenticate with the API?",
//       timestamp: new Date(Date.now() - 60000),
//     },
//     {
//       id: "2",
//       type: "bot",
//       content: "Based on your API documentation, authentication requires an API key in the Authorization header. Here's the format:\n\n```\nAuthorization: Bearer YOUR_API_KEY\n```\n\nYou can obtain your API key from the developer dashboard under the 'API Keys' section.",
//       timestamp: new Date(Date.now() - 30000),
//     },
//   ]);

//   const [inputValue, setInputValue] = useState<string>("");
//   const [showUpload, setShowUpload] = useState<boolean>(false);
//   const [isUploadingDoc, setIsUploadingDoc] = useState<boolean>(false);
//   const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
//   const [error, setError] = useState<string | null>(null);

//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   const handleLogout = async (): Promise<void> => {
//     try {
//       await fetch("http://127.0.0.1:8000/api/logout", { method: "POST" });
//       // Clear local state/cache
//       setDocuments([]);
//       setChatSessions([]);
//       setMessages([]);
//       setCurrentChatId("");
//       // Assume: localStorage.removeItem('token'); window.location.href = '/login';
//       console.log("Logged out and cache cleared");
//     } catch (err: unknown) {
//       console.error("Logout failed:", err);
//     }
//   };

//   const handleFileUpload = async (file: File): Promise<void> => {
//     if (!file.name.toLowerCase().match(/\.(pdf|docx|txt)$/)) {
//       setError("Only PDF, DOCX, TXT supported");
//       return;
//     }

//     setIsUploadingDoc(true);
//     setError(null);

//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       const response = await fetch("http://127.0.0.1:8000/api/upload", {
//         method: "POST",
//         body: formData
//       });

//       if (!response.ok) {
//         throw new Error(await response.text());
//       }

//       setDocuments(prev => prev.map(doc => ({ ...doc, isActive: false })).concat({
//         id: Date.now().toString(),
//         name: file.name,
//         preview: "Processed and ready",
//         uploadDate: new Date(),
//         isActive: true
//       }));

//       setShowUpload(false);
//     } catch (err: unknown) {
//       const message = err instanceof Error ? err.message : "Upload failed";
//       setError(message);
//     } finally {
//       setIsUploadingDoc(false);
//     }
//   };

//   const handleSendMessage = async (): Promise<void> => {
//     if (!inputValue.trim()) return;

//     const newMessage: Message = {
//       id: Date.now().toString(),
//       type: "user",
//       content: inputValue,
//       timestamp: new Date(),
//     };

//     setMessages(prev => [...prev, newMessage]);
//     setInputValue("");
//     setIsSendingMessage(true);
//     setError(null);

//     setChatSessions(prev =>
//       prev.map(chat =>
//         chat.id === currentChatId
//           ? { ...chat, lastMessage: inputValue, timestamp: new Date() }
//           : chat
//       )
//     );

//     try {
//       const response = await fetch("http://127.0.0.1:8000/api/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ question: inputValue })
//       });

//       if (!response.ok) {
//         throw new Error(await response.text());
//       }

//       const data = await response.json();

//       const botMessage: Message = {
//         id: (Date.now() + 1).toString(),
//         type: "bot",
//         content: data.answer,
//         timestamp: new Date(),
//       };

//       setMessages(prev => [...prev, botMessage]);
//     } catch (err: unknown) {
//       const message = err instanceof Error ? err.message : "Chat failed";
//       setError(message);
//       const errorMsg: Message = {
//         id: (Date.now() + 2).toString(),
//         type: "bot",
//         content: `Error: ${message}`,
//         timestamp: new Date(),
//       };
//       setMessages(prev => [...prev, errorMsg]);
//     } finally {
//       setIsSendingMessage(false);
//     }
//   };

//   const handleNewChat = (): void => {
//     const newChat: ChatSession = {
//       id: Date.now().toString(),
//       title: "New Chat",
//       lastMessage: "",
//       timestamp: new Date(),
//       documentId: documents[0]?.id || "1"
//     };
    
//     setChatSessions(prev => [newChat, ...prev]);
//     setCurrentChatId(newChat.id);
//     setMessages([]);
//   };

//   const switchChat = (chatId: string): void => {
//     setCurrentChatId(chatId);
//     setMessages([]); // Load messages for the selected chat in real app
//   };

//   const switchDocument = (docId: string): void => {
//     setDocuments(prev => prev.map(doc => ({
//       ...doc,
//       isActive: doc.id === docId
//     })));
//   };

//   const currentChat = chatSessions.find(chat => chat.id === currentChatId);

//   return (
//     <>
//       <Navigation 
//         onAuthModal={() => {}} 
//         isAuthenticated={true} 
//         userEmail="user@example.com" 
//       />
//       <div className="flex h-screen bg-primary-bg pt-16">
//         {/* Sidebar */}
//         <div className="w-80 bg-card-bg border-r border-border-color flex flex-col">
//           {/* Sidebar Header */}
//           <div className="p-4 border-b border-border-color">
//             <Button 
//               onClick={handleNewChat}
//               className="w-full bg-primary-blue hover:bg-blue-600 mb-3"
//               data-testid="button-new-chat"
//             >
//               <Plus className="h-4 w-4 mr-2" />
//               New Chat
//             </Button>
//             <Button
//               onClick={() => setShowUpload(!showUpload)}
//               variant="outline" 
//               className="w-full border-border-color"
//               data-testid="button-upload-doc"
//             >
//               <Upload className="h-4 w-4 mr-2" />
//               Upload Document
//             </Button>
//           </div>

//           {/* File Upload Area */}
//           {showUpload && (
//             <div className="p-4 border-b border-border-color">
//               <div className="space-y-2">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-sm font-medium">Upload Document</h3>
//                   <Button 
//                     variant="ghost" 
//                     size="sm"
//                     onClick={() => setShowUpload(false)}
//                     data-testid="button-close-upload"
//                   >
//                     <X className="h-4 w-4" />
//                   </Button>
//                 </div>
//                 {error && <p className="text-red-500 text-xs">{error}</p>}
//                 {isUploadingDoc ? (
//                   <div className="text-center py-4">Processing...</div>
//                 ) : (
//                   <FileUpload
//                     onFileSelect={handleFileUpload}
//                     acceptedTypes=".pdf,.docx,.txt"
//                     maxSize={10}
//                     className="min-h-[100px]"
//                   />
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Documents Section */}
//           <div className="p-4 border-b border-border-color">
//             <h3 className="text-sm font-medium text-text-secondary mb-3">Documents</h3>
//             <div className="space-y-2">
//               {documents.map((doc) => (
//                 <div 
//                   key={doc.id}
//                   className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors ${
//                     doc.isActive 
//                       ? "bg-primary-blue/10 border border-primary-blue/30" 
//                       : "hover:bg-border-color/20"
//                   }`}
//                   onClick={() => switchDocument(doc.id)}
//                   data-testid={`document-${doc.id}`}
//                 >
//                   <FileText className={`mr-3 h-4 w-4 ${doc.isActive ? "text-primary-blue" : "text-text-secondary"}`} />
//                   <div className="flex-1 min-w-0">
//                     <div className={`font-medium text-xs truncate ${doc.isActive ? "text-primary-blue" : ""}`}>
//                       {doc.name}
//                     </div>
//                     <div className="text-xs text-text-secondary truncate">
//                       {doc.preview}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Chat History */}
//           <div className="flex-1 overflow-y-auto p-4">
//             <h3 className="text-sm font-medium text-text-secondary mb-3">Recent Chats</h3>
//             <div className="space-y-2">
//               {chatSessions.map((chat) => (
//                 <div
//                   key={chat.id}
//                   className={`p-3 rounded-lg cursor-pointer transition-colors ${
//                     chat.id === currentChatId
//                       ? "bg-primary-blue/10 border border-primary-blue/30"
//                       : "hover:bg-border-color/20"
//                   }`}
//                   onClick={() => switchChat(chat.id)}
//                   data-testid={`chat-${chat.id}`}
//                 >
//                   <div className={`font-medium text-sm truncate mb-1 ${
//                     chat.id === currentChatId ? "text-primary-blue" : ""
//                   }`}>
//                     {chat.title}
//                   </div>
//                   <div className="text-xs text-text-secondary truncate">
//                     {chat.lastMessage || "No messages yet"}
//                   </div>
//                   <div className="text-xs text-text-secondary mt-1">
//                     {chat.timestamp.toLocaleDateString()}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Main Chat Interface */}
//         <div className="flex-1 flex flex-col">
//           {/* Chat Header */}
//           <div className="border-b border-border-color p-4">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center">
//                 <MessageSquare className="text-primary-blue h-6 w-6 mr-3" />
//                 <div>
//                   <h2 className="font-semibold">{currentChat?.title || "Smart Documentation"}</h2>
//                   <p className="text-sm text-text-secondary">
//                     {documents.find(d => d.isActive)?.name || "No document selected"}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center space-x-2">
//                 <Button variant="ghost" size="sm" onClick={handleLogout} title="Logout (clears cache)">
//                   <LogOut className="h-4 w-4" />
//                 </Button>
//                 <Button variant="ghost" size="sm" data-testid="button-chat-options">
//                   <MoreVertical className="h-4 w-4" />
//                 </Button>
//               </div>
//             </div>
//           </div>

//           {/* Chat Messages Area */}
//           <div className="flex-1 p-6 overflow-y-auto">
//             {messages.length === 0 ? (
//               <div className="flex items-center justify-center h-full">
//                 <div className="text-center max-w-md">
//                   <Bot className="text-primary-blue h-12 w-12 mx-auto mb-4" />
//                   <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
//                   <p className="text-text-secondary mb-6">
//                     I'm ready to help you analyze and answer questions about your documents. Upload a document and start asking questions!
//                   </p>
//                   <div className="space-y-2 text-sm text-text-secondary">
//                     <p>💡 Try asking: "What is this document about?"</p>
//                     <p>💡 Or: "Summarize the key points"</p>
//                     <p>💡 Or: "Extract the main requirements"</p>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div className="max-w-4xl mx-auto space-y-6">
//                 {messages.map((message) => (
//                   <div key={message.id} className="flex items-start space-x-4" data-testid={`message-${message.type}`}>
//                     <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
//                       message.type === "user" 
//                         ? "bg-primary-blue" 
//                         : "bg-card-bg border border-border-color"
//                     }`}>
//                       {message.type === "user" ? (
//                         <User className="text-white h-4 w-4" />
//                       ) : (
//                         <Bot className="text-primary-blue h-4 w-4" />
//                       )}
//                     </div>
//                     <div className={`flex-1 ${
//                       message.type === "user" 
//                         ? "bg-primary-blue/10 p-4 rounded-lg" 
//                         : "bg-transparent"
//                     }`}>
//                       <div className={`${message.type === "user" ? "text-white" : ""}`}>
//                         <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
//                       </div>
//                       <div className="text-xs text-text-secondary mt-2">
//                         {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//                 <div ref={messagesEndRef} />
//               </div>
//             )}
//           </div>

//           {/* Chat Input */}
//           <div className="border-t border-border-color p-4">
//             <div className="max-w-4xl mx-auto">
//               <div className="relative">
//                 <Input
//                   value={inputValue}
//                   onChange={(e) => setInputValue(e.target.value)}
//                   onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
//                   placeholder="Ask a question about your document... (Shift+Enter for new line)"
//                   className="w-full bg-card-bg border-border-color pr-12 focus:border-primary-blue"
//                   disabled={isSendingMessage}
//                   data-testid="input-chat-message"
//                 />
//                 <Button
//                   onClick={handleSendMessage}
//                   disabled={!inputValue.trim() || isSendingMessage}
//                   variant="ghost"
//                   size="sm"
//                   className="absolute right-2 top-1/2 transform -translate-y-1/2 text-primary-blue hover:text-primary-blue-dark disabled:opacity-50"
//                   data-testid="button-send-message"
//                 >
//                   {isSendingMessage ? (
//                     <div className="w-4 h-4 border-2 border-primary-blue border-t-transparent rounded-full animate-spin" />
//                   ) : (
//                     <Send className="h-4 w-4" />
//                   )}
//                 </Button>
//               </div>
//               {error && <p className="text-red-500 text-xs mt-2 text-center">{error}</p>}
//               <div className="text-xs text-text-secondary mt-2 text-center">
//                 SmartDocQ uses AI to analyze your documents. Responses may contain errors.
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }






import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, MessageSquare, User, Bot, Send, Upload, Plus, X, MoreVertical, LogOut } from "lucide-react";
import FileUpload from "@/components/file-upload";
import Navigation from "@/components/navigation";

interface Message {
  id: string;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
}

interface Document {
  id: string;
  name: string;
  preview: string;
  uploadDate: Date;
  isActive: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  documentId: string;
}

export default function SmartDocumentation() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string>("");
    const API_BASE = "http://127.0.0.1:5000/api";
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const [showUpload, setShowUpload] = useState<boolean>(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState<boolean>(false);
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [docLoaded, setDocLoaded] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Logout
  const handleLogout = async (): Promise<void> => {
    try {
  await fetch("http://127.0.0.1:5000/api/logout", { method: "POST" });
      setDocuments([]);
      setChatSessions([]);
      setMessages([]);
      setCurrentChatId("");
      setDocLoaded(false);
      console.log("Logged out and cache cleared");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Upload
  const handleFileUpload = async (file: File): Promise<void> => {
    if (!file.name.toLowerCase().match(/\.(pdf|docx|txt)$/)) {
      setError("Only PDF, DOCX, and TXT files are supported.");
      return;
    }

    setIsUploadingDoc(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
  const response = await fetch("http://127.0.0.1:8000/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      console.log("Document processed:", data);

      setDocuments([
        {
          id: Date.now().toString(),
          name: file.name,
          preview: "Document ready for Q&A",
          uploadDate: new Date(),
          isActive: true,
        },
      ]);
      setDocLoaded(true);
      setShowUpload(false);

      // Start a new chat after document upload
      handleNewChat();
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setIsUploadingDoc(false);
    }
  };

  // Send message
  const handleSendMessage = async (): Promise<void> => {
    if (!inputValue.trim()) return;

    if (!docLoaded) {
      setError("⚠️ Please upload and process a document first.");
      return;
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");
    setIsSendingMessage(true);
    setError(null);

    try {
  const response = await fetch("http://127.0.0.1:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: newMessage.content }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }

      const data = await response.json();
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: data.answer || "No answer received.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      const msg = err.message || "Error contacting model.";
      setError(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          type: "bot",
          content: `❌ ${msg}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleNewChat = (): void => {
    const newChat: ChatSession = {
      id: Date.now().toString(),
      title: "New Chat",
      lastMessage: "",
      timestamp: new Date(),
      documentId: documents[0]?.id || "1",
    };
    setChatSessions((prev) => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
    setMessages([]);
  };

  const switchChat = (chatId: string): void => {
    setCurrentChatId(chatId);
    setMessages([]);
  };

  const currentChat = chatSessions.find((chat) => chat.id === currentChatId);

  return (
    <>
      <Navigation onAuthModal={() => {}} isAuthenticated={true} userEmail="user@example.com" />
      <div className="smartdocq-bg-space">
        {/* Space background elements */}
        <div className="smartdocq-space-layer">
          <div className="smartdocq-stars"></div>
          <div className="smartdocq-planet smartdocq-planet--sm"></div>
          <div className="smartdocq-planet smartdocq-planet--md"></div>
          <div className="smartdocq-planet smartdocq-planet--lg"></div>
          <div className="smartdocq-moon"></div>
          <div className="smartdocq-rocket"></div>
          <div className="smartdocq-rocket smartdocq-rocket--right"></div>
          <div className="smartdocq-galaxy">
            <div className="smartdocq-galaxy-core"></div>
            <div className="smartdocq-galaxy-arm arm--a"></div>
            <div className="smartdocq-galaxy-arm arm--b"></div>
          </div>
        </div>
        {/* Main app content */}
        <div className="flex h-screen bg-transparent pt-16 relative z-10">
          {/* Sidebar */}
          <div className="w-80 bg-card-bg border-r border-border-color flex flex-col">
            <div className="p-4 border-b border-border-color">
              <Button onClick={handleNewChat} className="w-full bg-primary-blue hover:bg-primary-blue-dark mb-3">
                <Plus className="h-4 w-4 mr-2" /> New Chat
              </Button>
              <Button
                onClick={() => setShowUpload(!showUpload)}
                variant="outline"
                className="w-full border-border-color"
              >
                <Upload className="h-4 w-4 mr-2" /> Upload Document
              </Button>
            </div>

            {showUpload && (
              <div className="p-4 border-b border-border-color">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Upload Document</h3>
                    <Button variant="ghost" size="sm" onClick={() => setShowUpload(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {error && <p className="text-red-500 text-xs">{error}</p>}
                  {isUploadingDoc ? (
                    <div className="text-center py-4 text-sm">Processing...</div>
                  ) : (
                    <FileUpload
                      onFileSelect={handleFileUpload}
                      acceptedTypes=".pdf,.docx,.txt"
                      maxSize={10}
                      className="min-h-[100px]"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Documents Section */}
            <div className="p-4 border-b border-border-color">
              <h3 className="text-sm font-medium text-text-secondary mb-3">Documents</h3>
              {documents.length === 0 ? (
                <p className="text-xs text-text-secondary">No document uploaded yet.</p>
              ) : (
                documents.map((doc) => (
                  <div
                    key={doc.id}
                    className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors ${
                      doc.isActive ? "bg-primary-blue/10 border border-primary-blue/30" : "hover:bg-border-color/20"
                    }`}
                  >
                    <FileText className={`mr-3 h-4 w-4 ${doc.isActive ? "text-primary-blue" : "text-text-secondary"}`} />
                    <div className="flex-1 min-w-0">
                      <div
                        className={`font-medium text-xs truncate ${doc.isActive ? "text-primary-blue" : ""}`}
                      >
                        {doc.name}
                      </div>
                      <div className="text-xs text-text-secondary truncate">{doc.preview}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4">
              <h3 className="text-sm font-medium text-text-secondary mb-3">Recent Chats</h3>
              {chatSessions.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => switchChat(chat.id)}
                  className={`p-3 rounded-lg cursor-pointer ${
                    chat.id === currentChatId
                      ? "bg-primary-blue/10 border border-primary-blue/30"
                      : "hover:bg-border-color/20"
                  }`}
                >
                  <div
                    className={`font-medium text-sm truncate mb-1 ${
                      chat.id === currentChatId ? "text-primary-blue" : ""
                    }`}
                  >
                    {chat.title}
                  </div>
                  <div className="text-xs text-text-secondary truncate">
                    {chat.lastMessage || "No messages yet"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Main Chat Interface */}
          <div className="flex-1 flex flex-col">
            <div className="border-b border-border-color p-4 flex justify-between items-center">
              <div className="flex items-center">
                <MessageSquare className="text-primary-blue h-6 w-6 mr-3" />
                <div>
                  <h2 className="font-semibold">{currentChat?.title || "Smart Documentation"}</h2>
                  <p className="text-sm text-text-secondary">
                    {documents.find((d) => d.isActive)?.name || "No document selected"}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              <div className="max-w-2xl mx-auto flex flex-col gap-6 justify-center min-h-[60vh]">
                {messages.length === 0 ? (
                  <div className="text-center text-text-secondary text-lg opacity-80 mt-24">
                    Upload a document and ask a question to begin.
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`smartdocq-chat-row ${message.type === "user" ? "user" : "bot"}`}
                    >
                      <div className={`smartdocq-chat-bubble ${message.type === "user" ? "user" : "bot"} shadow-md rounded-2xl px-6 py-4`}
                        style={{ maxWidth: '80%', marginLeft: message.type === 'user' ? 'auto' : undefined, marginRight: message.type === 'bot' ? 'auto' : undefined }}
                      >
                        <p className="whitespace-pre-wrap leading-relaxed text-base">{message.content}</p>
                        <div className="text-xs text-text-secondary mt-2 text-right">
                          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="border-t border-border-color p-4">
              <div className="relative max-w-4xl mx-auto">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                  placeholder="Ask a question about your document..."
                  disabled={isSendingMessage}
                  className="w-full bg-card-bg border-border-color pr-12 focus:border-primary-blue"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isSendingMessage}
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-primary-blue"
                >
                  {isSendingMessage ? (
                    <div className="w-4 h-4 border-2 border-primary-blue border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {error && <p className="text-red-500 text-xs mt-2 text-center">{error}</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
