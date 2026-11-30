import React, { useState, useEffect, useContext, createContext, useMemo } from 'react';

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

// ==========================================
// PRATECH DIGITAL DIARY
// Aero Glass Edition + 3 Themes
// ==========================================

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

const THEMES = {
  purple: {
    id: 'purple',
    label: 'Dark Purple',
    swatch: '#8B5CF6',
    statusBar: 'light-content',
    font: undefined,
    bg: '#120B24',
    orbA: '#7C3AED',
    orbB: '#3B82F6',
    orbC: '#C026D3',
    glass: 'rgba(40, 28, 78, 0.62)',
    glassStrong: 'rgba(60, 40, 110, 0.78)',
    glassBorder: 'rgba(210, 190, 255, 0.45)',
    shine: 'rgba(255, 255, 255, 0.14)',
    primary: '#8B5CF6',
    primaryDark: '#5B2FC9',
    secondary: '#3B82F6',
    text: '#F5F0FF',
    muted: '#B3A5D6',
    inputBg: 'rgba(10, 5, 25, 0.55)',
    danger: '#F87171',
    onPrimary: '#FFFFFF',
  },
  blue: {
    id: 'blue',
    label: 'Light Blue',
    swatch: '#38BDF8',
    statusBar: 'dark-content',
    font: undefined,
    bg: '#CFE9FA',
    orbA: '#38BDF8',
    orbB: '#A7F3D0',
    orbC: '#FFFFFF',
    glass: 'rgba(255, 255, 255, 0.55)',
    glassStrong: 'rgba(235, 248, 255, 0.82)',
    glassBorder: 'rgba(255, 255, 255, 0.95)',
    shine: 'rgba(255, 255, 255, 0.5)',
    primary: '#2E9BE6',
    primaryDark: '#1668B3',
    secondary: '#0EA5A5',
    text: '#0B2A44',
    muted: '#4A6A85',
    inputBg: 'rgba(255, 255, 255, 0.75)',
    danger: '#DC2626',
    onPrimary: '#FFFFFF',
  },
  brown: {
    id: 'brown',
    label: 'Vintage Diary',
    swatch: '#8B5A2B',
    statusBar: 'light-content',
    font: SERIF,
    bg: '#2B1B10',
    orbA: '#A0662F',
    orbB: '#6B3E1E',
    orbC: '#D8B573',
    glass: 'rgba(222, 196, 150, 0.88)',
    glassStrong: 'rgba(235, 212, 170, 0.95)',
    glassBorder: 'rgba(90, 55, 25, 0.7)',
    shine: 'rgba(255, 245, 220, 0.30)',
    primary: '#8B5A2B',
    primaryDark: '#4E2E12',
    secondary: '#6F4A22',
    text: '#3A2410',
    muted: '#7A5A3A',
    inputBg: 'rgba(250, 238, 210, 0.85)',
    danger: '#A12A1F',
    onPrimary: '#FFF3DC',
  },
};

const STORAGE_ENTRIES = '@pratech_entries';
const STORAGE_CONTACTS = '@pratech_contacts';
const STORAGE_THEME = '@pratech_theme';

const ThemeContext = createContext(THEMES.purple);
const useTheme = () => useContext(ThemeContext);

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const formatDate = (date = new Date()) =>
  date.toLocaleString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const getSafeArray = (value) => {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// ==========================================
// AERO BUILDING BLOCKS (defined outside App
// so inputs keep focus while typing)
// ==========================================

// Frosted glass panel with a glossy top highlight
const Glass = ({ children, style, strong = false }) => {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: strong ? t.glassStrong : t.glass,
          borderColor: t.glassBorder,
          borderWidth: 1,
          borderRadius: 14,
          overflow: 'hidden',
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 6,
        },
        style,
      ]}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '45%',
          backgroundColor: t.shine,
        }}
      />
      {children}
    </View>
  );
};

const SectionTitle = ({ children }) => {
  const t = useTheme();
  return (
    <Text
      style={{
        color: t.text,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
        marginTop: 4,
        fontFamily: t.font,
      }}
    >
      {children}
    </Text>
  );
};

const Label = ({ children }) => {
  const t = useTheme();
  return (
    <Text
      style={{
        color: t.muted,
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 6,
        marginTop: 4,
        fontFamily: t.font,
      }}
    >
      {children}
    </Text>
  );
};

const Field = ({ label, placeholder, value, onChangeText, multiline = false }) => {
  const t = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <Label>{label}</Label>
      <TextInput
        style={{
          backgroundColor: t.inputBg,
          color: t.text,
          borderColor: t.glassBorder,
          borderWidth: 1,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          fontSize: 15,
          fontFamily: t.font,
          minHeight: multiline ? 130 : 44,
        }}
        placeholder={placeholder}
        placeholderTextColor={t.muted}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );
};

// Classic glossy Aero button
const AeroButton = ({ title, onPress, alt = false }) => {
  const t = useTheme();
  const base = alt ? t.secondary : t.primary;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={{
        backgroundColor: base,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: t.glassBorder,
        overflow: 'hidden',
        marginTop: 8,
        shadowColor: '#000',
        shadowOpacity: 0.35,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 4,
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50%',
          backgroundColor: 'rgba(255,255,255,0.32)',
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50%',
          backgroundColor: 'rgba(0,0,0,0.14)',
        }}
      />
      <Text
        style={{
          color: t.onPrimary,
          textAlign: 'center',
          fontWeight: '700',
          fontSize: 15,
          paddingVertical: 13,
          fontFamily: t.font,
          textShadowColor: 'rgba(0,0,0,0.4)',
          textShadowRadius: 2,
          textShadowOffset: { width: 0, height: 1 },
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const PersonSelector = ({ contacts, selected, onSelect }) => {
  const t = useTheme();

  if (contacts.length === 0) {
    return (
      <Text style={{ color: t.muted, fontSize: 13, marginBottom: 12, fontFamily: t.font }}>
        No people added yet. Visit People Book to add someone.
      </Text>
    );
  }

  const Chip = ({ active, label, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 16,
        marginRight: 8,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: t.glassBorder,
        backgroundColor: active ? t.primary : t.inputBg,
      }}
    >
      <Text
        style={{
          color: active ? t.onPrimary : t.text,
          fontWeight: '600',
          fontSize: 13,
          fontFamily: t.font,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Chip active={selected === ''} label="None" onPress={() => onSelect('')} />
      {contacts.map((p) => (
        <Chip
          key={p.id}
          active={selected === p.name}
          label={`✨ ${p.name}`}
          onPress={() => onSelect(p.name)}
        />
      ))}
    </ScrollView>
  );
};

const Banner = ({ small, title, description, emoji }) => {
  const t = useTheme();
  return (
    <Glass strong style={{ padding: 20, marginBottom: 16 }}>
      {small ? (
        <Text style={{ color: t.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, fontFamily: t.font }}>
          {small}
        </Text>
      ) : null}
      <Text style={{ color: t.text, fontSize: 24, fontWeight: '800', marginTop: 6, fontFamily: t.font }}>
        {title}
      </Text>
      {description ? (
        <Text style={{ color: t.muted, fontSize: 14, marginTop: 8, lineHeight: 20, fontFamily: t.font }}>
          {description}
        </Text>
      ) : null}
      {emoji ? (
        <Text style={{ position: 'absolute', right: 16, top: 14, fontSize: 34 }}>{emoji}</Text>
      ) : null}
    </Glass>
  );
};

const EmptyCard = ({ emoji, title, text }) => {
  const t = useTheme();
  return (
    <Glass style={{ padding: 28, alignItems: 'center' }}>
      <Text style={{ fontSize: 36 }}>{emoji}</Text>
      <Text style={{ color: t.text, fontSize: 17, fontWeight: '700', marginTop: 8, fontFamily: t.font }}>
        {title}
      </Text>
      <Text style={{ color: t.muted, fontSize: 13, textAlign: 'center', marginTop: 6, fontFamily: t.font }}>
        {text}
      </Text>
    </Glass>
  );
};

const EntryCard = ({ item, onDelete }) => {
  const t = useTheme();
  return (
    <Glass style={{ padding: 16, marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
        <View>
          <Text style={{ color: t.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, fontFamily: t.font }}>
            {item.type === 'Guided' ? '✨ GUIDED ENTRY' : '✍️ DIRECT ENTRY'}
          </Text>
          <Text style={{ color: t.muted, fontSize: 12, marginTop: 2, fontFamily: t.font }}>
            {item.date}
          </Text>
        </View>
        <TouchableOpacity onPress={() => onDelete(item.id)}>
          <Text style={{ fontSize: 18 }}>🗑️</Text>
        </TouchableOpacity>
      </View>
      <Text style={{ color: t.text, fontSize: 15, lineHeight: 22, fontFamily: t.font }}>
        {item.content}
      </Text>
      {item.person ? (
        <Text style={{ color: t.secondary, fontSize: 13, marginTop: 10, fontWeight: '600', fontFamily: t.font }}>
          👤 {item.person}
        </Text>
      ) : null}
    </Glass>
  );
};

// Aero-style title bar with theme switcher
const Header = ({ themeId, onTheme }) => {
  const t = useTheme();
  return (
    <Glass strong style={{ borderRadius: 0, borderWidth: 0, borderBottomWidth: 1 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 18,
          paddingVertical: 12,
        }}
      >
        <View>
          <Text style={{ color: t.text, fontSize: 22, fontWeight: '800', fontFamily: t.font }}>
            PraTECH<Text style={{ color: t.primary }}>.</Text>
          </Text>
          <Text style={{ color: t.muted, fontSize: 10, letterSpacing: 1.5, fontWeight: '700', fontFamily: t.font }}>
            YOUR PERSONAL SPACE
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {Object.values(THEMES).map((th) => (
            <TouchableOpacity
              key={th.id}
              onPress={() => onTheme(th.id)}
              accessibilityLabel={`${th.label} theme`}
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                marginLeft: 10,
                backgroundColor: th.swatch,
                borderWidth: themeId === th.id ? 3 : 1,
                borderColor: themeId === th.id ? t.text : t.glassBorder,
                shadowColor: '#000',
                shadowOpacity: 0.3,
                shadowRadius: 3,
                elevation: 3,
              }}
            />
          ))}
        </View>
      </View>
    </Glass>
  );
};

const BottomNavigation = ({ tabs, activeTab, onChange }) => {
  const t = useTheme();
  return (
    <Glass strong style={{ borderRadius: 0, borderWidth: 0, borderTopWidth: 1 }}>
      <View style={{ flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 8 }}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.7}
              onPress={() => onChange(tab.id)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 8,
                marginHorizontal: 3,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: active ? t.glassBorder : 'transparent',
                backgroundColor: active ? t.shine : 'transparent',
              }}
            >
              <Text style={{ fontSize: 20 }}>{tab.icon}</Text>
              <Text
                style={{
                  color: active ? t.text : t.muted,
                  fontSize: 11,
                  fontWeight: active ? '800' : '600',
                  marginTop: 2,
                  fontFamily: t.font,
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </Glass>
  );
};

// ==========================================
// APP
// ==========================================

export default function App() {
  const [themeId, setThemeId] = useState('purple');
  const theme = THEMES[themeId] || THEMES.purple;

  const [activeTab, setActiveTab] = useState('write');
  const [entries, setEntries] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Direct writer
  const [directText, setDirectText] = useState('');
  const [selectedDirectPerson, setSelectedDirectPerson] = useState('');

  // Guided writer
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');
  const [q4, setQ4] = useState('');
  const [selectedIndirectPerson, setSelectedIndirectPerson] = useState('');

  // People book
  const [contactName, setContactName] = useState('');
  const [contactRelation, setContactRelation] = useState('');
  const [contactNote, setContactNote] = useState('');

  // ---------- LOAD ----------
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [savedEntries, savedContacts, savedTheme] = await Promise.all([
        AsyncStorage.getItem(STORAGE_ENTRIES),
        AsyncStorage.getItem(STORAGE_CONTACTS),
        AsyncStorage.getItem(STORAGE_THEME),
      ]);
      setEntries(getSafeArray(savedEntries || '[]'));
      setContacts(getSafeArray(savedContacts || '[]'));
      if (savedTheme && THEMES[savedTheme]) setThemeId(savedTheme);
    } catch (error) {
      console.error('Loading error:', error);
      Alert.alert('Storage Error', 'Unable to load your saved diary data.');
    } finally {
      setLoading(false);
    }
  };

  const changeTheme = async (id) => {
    setThemeId(id);
    try {
      await AsyncStorage.setItem(STORAGE_THEME, id);
    } catch (error) {
      console.error('Theme storage error:', error);
    }
  };

  // ---------- STORAGE ----------
  const persist = async (key, data, errorMessage) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Storage error:', error);
      Alert.alert('Error', errorMessage);
      return false;
    }
  };

  const persistEntries = (data) => persist(STORAGE_ENTRIES, data, 'Could not save your diary entry.');
  const persistContacts = (data) => persist(STORAGE_CONTACTS, data, 'Could not save your contacts.');

  // ---------- DIRECT ENTRY ----------
  const handleSaveDirect = async () => {
    if (!directText.trim()) {
      Alert.alert('Empty Entry', 'Write something before saving!');
      return;
    }

    const newEntry = {
      id: makeId(),
      date: formatDate(),
      timestamp: Date.now(),
      type: 'Direct',
      person: selectedDirectPerson,
      content: directText.trim(),
    };

    const updated = [newEntry, ...entries];

    if (await persistEntries(updated)) {
      setEntries(updated);
      setDirectText('');
      setSelectedDirectPerson('');
      Alert.alert('Entry Saved ✨', 'Your memories have been saved successfully.');
    }
  };

  // ---------- GUIDED ENTRY ----------
  const handleGenerateIndirect = async () => {
    if (!q1.trim() && !q2.trim() && !q4.trim()) {
      Alert.alert('Missing Information', 'Please answer at least one question.');
      return;
    }

    const strip = (s) => s.trim().replace(/[.!?]+$/, '');
    const parts = [];

    if (q1.trim()) parts.push(`Today felt like a ${strip(q1)} day.`);
    if (q2.trim()) parts.push(`One moment that stood out was: ${strip(q2)}.`);
    if (selectedIndirectPerson) {
      parts.push(
        `I also spent some time with ${selectedIndirectPerson}, which made the day more memorable.`
      );
    }
    if (q4.trim()) parts.push(`Looking ahead, I'm excited about: ${strip(q4)}.`);

    const paragraph = parts.join(' ');

    const newEntry = {
      id: makeId(),
      date: formatDate(),
      timestamp: Date.now(),
      type: 'Guided',
      person: selectedIndirectPerson,
      content: paragraph,
    };

    const updated = [newEntry, ...entries];

    if (await persistEntries(updated)) {
      setEntries(updated);
      setQ1('');
      setQ2('');
      setQ4('');
      setSelectedIndirectPerson('');
      Alert.alert('Your Paragraph Is Ready ✨', paragraph);
    }
  };

  // ---------- CONTACTS ----------
  const handleAddContact = async () => {
    if (!contactName.trim()) {
      Alert.alert('Missing Name', "Please enter a person's name.");
      return;
    }

    const newContact = {
      id: makeId(),
      name: contactName.trim(),
      relation: contactRelation.trim(),
      note: contactNote.trim(),
    };

    const updated = [...contacts, newContact];

    if (await persistContacts(updated)) {
      setContacts(updated);
      setContactName('');
      setContactRelation('');
      setContactNote('');
      Alert.alert('Person Added 👤', `${newContact.name} has been added to your People Book.`);
    }
  };

  // ---------- DELETE ----------
  const deleteEntry = (id) => {
    Alert.alert('Delete Entry', 'Are you sure you want to delete this memory?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = entries.filter((e) => e.id !== id);
          if (await persistEntries(updated)) setEntries(updated);
        },
      },
    ]);
  };

  const deleteContact = (id) => {
    Alert.alert('Remove Person', 'Remove this person from your People Book?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const updated = contacts.filter((p) => p.id !== id);
          if (await persistContacts(updated)) setContacts(updated);
        },
      },
    ]);
  };

  // ==========================================
  // SCREENS (plain render functions so text
  // inputs are never remounted while typing)
  // ==========================================

  const renderWrite = () => (
    <View>
      <Banner
        small="YOUR PRIVATE JOURNAL"
        title={'Every day has\na story to tell.'}
        description="Capture your thoughts, experiences and memories."
        emoji="✍️"
      />

      <Glass style={{ padding: 18, marginBottom: 16 }}>
        <SectionTitle>Write your story</SectionTitle>
        <Text style={{ color: theme.muted, fontSize: 12, marginBottom: 12, fontFamily: theme.font }}>
          📅 {formatDate()}
        </Text>

        <Field
          label="What's on your mind?"
          placeholder="Start writing your thoughts here..."
          value={directText}
          onChangeText={setDirectText}
          multiline
        />

        <Label>Tag someone special</Label>
        <PersonSelector
          contacts={contacts}
          selected={selectedDirectPerson}
          onSelect={setSelectedDirectPerson}
        />

        <AeroButton title="💾   Save My Memory" onPress={handleSaveDirect} />
      </Glass>

      <View style={{ flexDirection: 'row' }}>
        <Glass style={{ flex: 1, padding: 16, alignItems: 'center', marginRight: 8 }}>
          <Text style={{ color: theme.text, fontSize: 26, fontWeight: '800', fontFamily: theme.font }}>
            {entries.length}
          </Text>
          <Text style={{ color: theme.muted, fontSize: 12, fontFamily: theme.font }}>Memories</Text>
        </Glass>
        <Glass style={{ flex: 1, padding: 16, alignItems: 'center', marginLeft: 8 }}>
          <Text style={{ color: theme.text, fontSize: 26, fontWeight: '800', fontFamily: theme.font }}>
            {contacts.length}
          </Text>
          <Text style={{ color: theme.muted, fontSize: 12, fontFamily: theme.font }}>People</Text>
        </Glass>
      </View>
    </View>
  );

  const renderGuided = () => (
    <View>
      <Banner
        emoji="✨"
        title="Let your day become a story."
        description="Answer a few simple questions. PraTECH will turn your answers into a diary paragraph."
      />

      <Glass style={{ padding: 18 }}>
        <SectionTitle>Today's reflection</SectionTitle>

        <Field
          label="01 · How was your day?"
          placeholder="Productive, exciting, relaxing..."
          value={q1}
          onChangeText={setQ1}
        />
        <Field
          label="02 · Your favourite moment?"
          placeholder="Something interesting that happened..."
          value={q2}
          onChangeText={setQ2}
        />

        <Label>03 · Who did you spend time with?</Label>
        <PersonSelector
          contacts={contacts}
          selected={selectedIndirectPerson}
          onSelect={setSelectedIndirectPerson}
        />

        <Field
          label="04 · Looking forward to?"
          placeholder="Something you're excited about..."
          value={q4}
          onChangeText={setQ4}
        />

        <AeroButton title="✨   Generate My Paragraph" onPress={handleGenerateIndirect} alt />
      </Glass>
    </View>
  );

  const renderPeople = () => (
    <View>
      <Banner
        emoji="👥"
        title="The people in your story."
        description="Keep a little record of the people who make your life memorable."
      />

      <Glass style={{ padding: 18, marginBottom: 16 }}>
        <SectionTitle>Add a person</SectionTitle>
        <Field label="Name" placeholder="Enter person's name" value={contactName} onChangeText={setContactName} />
        <Field
          label="Relationship"
          placeholder="Friend, family, teacher..."
          value={contactRelation}
          onChangeText={setContactRelation}
        />
        <Field
          label="Personal note"
          placeholder="A little something about them..."
          value={contactNote}
          onChangeText={setContactNote}
          multiline
        />
        <AeroButton title="＋   Add to People Book" onPress={handleAddContact} />
      </Glass>

      <SectionTitle>Your People ({contacts.length})</SectionTitle>

      {contacts.length === 0 ? (
        <EmptyCard emoji="👤" title="No people yet" text="Add someone to start building your People Book." />
      ) : (
        contacts.map((person) => (
          <Glass key={person.id} style={{ padding: 14, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: theme.primary,
                  borderWidth: 2,
                  borderColor: theme.glassBorder,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                }}
              >
                <Text style={{ color: theme.onPrimary, fontSize: 20, fontWeight: '800', fontFamily: theme.font }}>
                  {person.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', fontFamily: theme.font }}>
                  {person.name}
                </Text>
                <Text style={{ color: theme.secondary, fontSize: 12, fontWeight: '600', fontFamily: theme.font }}>
                  {person.relation || 'Person'}
                </Text>
                {person.note ? (
                  <Text style={{ color: theme.muted, fontSize: 13, marginTop: 4, fontFamily: theme.font }}>
                    {person.note}
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity onPress={() => deleteContact(person.id)}>
                <Text style={{ fontSize: 18 }}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </Glass>
        ))
      )}
    </View>
  );

  const renderEntries = () => (
    <View>
      <Banner
        small={`${entries.length} SAVED ENTRIES`}
        title="Your memories."
        description="Every saved moment, all in one place."
      />

      {entries.length === 0 ? (
        <EmptyCard
          emoji="📚"
          title="Your story starts here"
          text="Your diary entries will appear here once you save your first memory."
        />
      ) : (
        entries.map((item) => <EntryCard key={item.id} item={item} onDelete={deleteEntry} />)
      )}
    </View>
  );

  const tabs = [
    { id: 'write', icon: '✍️', label: 'Write' },
    { id: 'indirect', icon: '✨', label: 'Guided' },
    { id: 'people', icon: '👥', label: 'People' },
    { id: 'entries', icon: '📚', label: 'Entries' },
  ];

  const renderScreen = () => {
    switch (activeTab) {
      case 'indirect':
        return renderGuided();
      case 'people':
        return renderPeople();
      case 'entries':
        return renderEntries();
      default:
        return renderWrite();
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: theme.text, fontSize: 16 }}>Loading your diary…</Text>
      </View>
    );
  }

  return (
    <ThemeContext.Provider value={theme}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />

        {/* Aero "wallpaper" glow orbs */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={[styles.orb, { top: -80, left: -70, width: 280, height: 280, backgroundColor: theme.orbA, opacity: 0.45 }]} />
          <View style={[styles.orb, { top: 260, right: -110, width: 300, height: 300, backgroundColor: theme.orbB, opacity: 0.35 }]} />
          <View style={[styles.orb, { bottom: -60, left: 20, width: 220, height: 220, backgroundColor: theme.orbC, opacity: 0.3 }]} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Header themeId={themeId} onTheme={changeTheme} />

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
            keyboardShouldPersistTaps="handled"
          >
            {renderScreen()}
          </ScrollView>

          <BottomNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
});
