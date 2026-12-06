import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { DEFAULT_SITE_CONTENT, deepMergeSiteContent } from '../config/defaultSiteContent';

const SiteContentContext = createContext(null);

export const SiteContentProvider = ({ children }) => {
  const [content, setContent] = useState(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);

  const refreshContent = useCallback(async () => {
    try {
      const { data } = await api.get('/site-content');
      if (data && data.content) {
        setContent(deepMergeSiteContent(DEFAULT_SITE_CONTENT, data.content));
        setUpdatedAt(data.updatedAt || null);
      }
    } catch (_err) {
      // Keep default site content seamlessly if API is offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const updateSection = async (section, sectionData) => {
    const { data } = await api.put('/site-content', { section, data: sectionData });
    if (data && data.content) {
      setContent(deepMergeSiteContent(DEFAULT_SITE_CONTENT, data.content));
      setUpdatedAt(data.updatedAt || null);
    }
    return data;
  };

  const resetSection = async (section) => {
    const { data } = await api.post('/site-content/reset', { section });
    if (data && data.content) {
      setContent(deepMergeSiteContent(DEFAULT_SITE_CONTENT, data.content));
      setUpdatedAt(data.updatedAt || null);
    }
    return data;
  };

  return (
    <SiteContentContext.Provider
      value={{
        content,
        loading,
        updatedAt,
        refreshContent,
        updateSection,
        resetSection,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    return {
      content: DEFAULT_SITE_CONTENT,
      loading: false,
      updatedAt: null,
      refreshContent: async () => {},
      updateSection: async () => {},
      resetSection: async () => {},
    };
  }
  return ctx;
};
