import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Star,
  Store,
  Tag,
  Wrench,
  X,
  Armchair,
  Car,
  Home,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

// ── Mazungumzo Project Imports ───────────────────────────────────────────────
import client from '../../api/client'; // Fixed: lowercase 'c'
import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { getAvatarColor, Spacing, useColors } from '../../constants';

/**
 * Mazungumzo Marketplace (Fully Integrated)
 * -----------------------------------------------------------------------------
 * Features:
 * - Dynamic Theming: Uses useColors() for Light/Dark mode support.
 * - Authenticated API: Uses your Axios 'client' for DRF communication.
 * - Navigation: Wired to 'ChatThread' and other app routes.
 * - Localized: Kenya-first defaults (KES, Nairobi/Kiambu counties).
 */

type ListingStatus = 'active' | 'sold' | 'pending' | 'draft';
type MarketplaceTab = 'discover' | 'mine' | 'saved';
type PriceSort = 'recommended' | 'low_high' | 'high_low' | 'newest';

type Category = {
  id: string;
  name: string;
  icon: any;
};

type Seller = {
  id: string;
  name: string;
  phone?: string;
  avatar?: string;
  verified: boolean;
  rating: number;
  totalSales: number;
};

type MarketplaceListing = {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: 'KES';
  category: string;
  location: string;
  county: string;
  status: ListingStatus;
  isSafePayEnabled: boolean;
  isMine: boolean;
  isSaved: boolean;
  createdAt: string;
  imageUrl?: string;
  seller: Seller;
};

type ListingFormState = {
  title: string;
  price: string;
  category: string;
  location: string;
  description: string;
  isSafePayEnabled: boolean;
  imageUri: string | null;
};

const CATEGORIES: any[] = [
  { id: 'all', name: 'All', icon: ShoppingBag },
  { id: 'electronics', name: 'Electronics', icon: Smartphone },
  { id: 'furniture', name: 'Furniture', icon: Armchair },
  { id: 'fashion', name: 'Fashion', icon: Shirt },
  { id: 'vehicles', name: 'Vehicles', icon: Car },
  { id: 'property', name: 'Property', icon: Home },
  { id: 'services', name: 'Services', icon: Wrench },
];

const DEFAULT_FORM: ListingFormState = {
  title: '',
  price: '',
  category: 'electronics',
  location: '',
  description: '',
  isSafePayEnabled: true,
  imageUri: null,
};

export function MarketplaceScreen() {
  const navigation = useNavigation<any>();
  const Colors = useColors();
  const dynamicStyles = createStyles(Colors);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<MarketplaceTab>('discover');
  const [priceSort, setPriceSort] = useState<PriceSort>('recommended');
  const [safePayOnly, setSafePayOnly] = useState(false);

  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailsListing, setDetailsListing] = useState<MarketplaceListing | null>(null);
  const [form, setForm] = useState<ListingFormState>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<any>(null);

  const fetchListings = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      // Fetch business profile and listings
      const [listingsRes, bizRes] = await Promise.all([
        client.get('/api/marketplace/listings/', {
          params: {
            search: search.trim() || undefined,
            category: selectedCategory !== 'all' ? selectedCategory : undefined,
            mine: activeTab === 'mine' ? 'true' : undefined,
            saved: activeTab === 'saved' ? 'true' : undefined,
          }
        }),
        client.get('/api/marketplace/business/')
      ]);

      const results = Array.isArray(listingsRes.data) ? listingsRes.data : listingsRes.data.data ?? [];
      setListings(results.map(normalizeListing));
      setBusinessProfile(bizRes.data.data);
    } catch (error) {
      console.error('Marketplace fetch error:', error);
      // Fallback to sample data if API fails during development
      if (listings.length === 0) {
        setListings(SAMPLE_LISTINGS);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab, safePayOnly, search, selectedCategory, listings.length]);

  useEffect(() => {
    fetchListings(false);
  }, [fetchListings]);

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();

    const visible = listings.filter(item => {
      const matchesSearch = !query || [item.title, item.description, item.location, item.county, item.seller.name]
        .join(' ')
        .toLowerCase()
        .includes(query);
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesTab = activeTab === 'discover' || (activeTab === 'mine' ? item.isMine : item.isSaved);
      const matchesSafePay = !safePayOnly || item.isSafePayEnabled;

      return matchesSearch && matchesCategory && matchesTab && matchesSafePay;
    });

    return visible.sort((a, b) => {
      if (priceSort === 'low_high') return a.price - b.price;
      if (priceSort === 'high_low') return b.price - a.price;
      if (priceSort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return Number(b.isSafePayEnabled) - Number(a.isSafePayEnabled) || b.seller.rating - a.seller.rating;
    });
  }, [activeTab, listings, priceSort, safePayOnly, search, selectedCategory]);

  const trustStats = useMemo(() => {
    const mine = listings.filter(item => item.isMine);
    const sold = mine.filter(item => item.status === 'sold').length;
    return {
      rating: 4.9,
      sales: Math.max(28, sold),
      active: listings.filter(item => item.status === 'active').length,
    };
  }, [listings]);

  const handleToggleSaved = async (listing: MarketplaceListing) => {
    const wasSaved = listing.isSaved;
    setListings(current => current.map(item => item.id === listing.id ? { ...item, isSaved: !wasSaved } : item));

    try {
      if (wasSaved) {
        await client.delete(`/api/marketplace/listings/${listing.id}/save/`);
      } else {
        await client.post(`/api/marketplace/listings/${listing.id}/save/`);
      }
    } catch (error) {
      setListings(current => current.map(item => item.id === listing.id ? { ...item, isSaved: wasSaved } : item));
      Alert.alert('Action failed', 'Could not update saved status. Please try again.');
    }
  };

  const handleContactSeller = (listing: MarketplaceListing) => {
    setDetailsListing(null);
    navigation.navigate('ChatThread', {
      recipientId: listing.seller.id,
      recipientName: listing.seller.name,
      context: {
        type: 'marketplace',
        id: listing.id,
        title: listing.title,
        price: listing.price,
      },
    });
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos to upload item images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7, // Compress for performance
    });

    if (!result.canceled && result.assets[0].uri) {
      setForm(prev => ({ ...prev, imageUri: result.assets[0].uri }));
    }
  };

  const handleSubmitListing = async () => {
    const title = form.title.trim();
    const price = Number(form.price.replace(/,/g, '').trim());
    const location = form.location.trim();
    const description = form.description.trim();

    if (!title || !price || !location || !description) {
      Alert.alert('Missing details', 'Please add a title, price, location, and description.');
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', String(price));
      formData.append('currency', 'KES');
      formData.append('category', form.category);
      formData.append('location', location);
      formData.append('is_safe_pay_enabled', String(form.isSafePayEnabled));

      if (form.imageUri) {
        const uriParts = form.imageUri.split('.');
        const fileType = uriParts[uriParts.length - 1];

        formData.append('image', {
          uri: form.imageUri,
          name: `listing_${Date.now()}.${fileType}`,
          type: `image/${fileType}`,
        } as any);
      }

      const response = await client.post('/api/marketplace/listings/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const created = normalizeListing(response.data);
      setListings(current => [created, ...current]);
      setForm(DEFAULT_FORM);
      setCreateOpen(false);
      setActiveTab('mine');
      Alert.alert('Success', 'Your item is now live!');
    } catch (error) {
      Alert.alert('Publish failed', 'Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const isVerifiedSeller = businessProfile?.is_verified;

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <AppHeader
        title="Marketplace"
        subtitle="Trusted local trade"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
        right={
          isVerifiedSeller ? (
            <IconButton
              icon={Plus}
              color={Colors.accent}
              onPress={() => setCreateOpen(true)}
            />
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={dynamicStyles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchListings(true)}
            tintColor={Colors.accent}
          />
        }
      >
        <View style={dynamicStyles.searchSection}>
          <View style={dynamicStyles.searchBar}>
            <Search size={20} color={Colors.muted} />
            <TextInput
              placeholder="Search items, sellers, estates..."
              placeholderTextColor={Colors.muted}
              value={search}
              onChangeText={setSearch}
              style={dynamicStyles.searchInput}
              returnKeyType="search"
            />
            {!!search && (
              <Pressable onPress={() => setSearch('')} hitSlop={10}>
                <X size={16} color={Colors.muted} />
              </Pressable>
            )}
          </View>
          <Pressable style={[dynamicStyles.filterBtn, filtersOpen && dynamicStyles.filterBtnActive]} onPress={() => setFiltersOpen(true)}>
            <Filter size={20} color={Colors.accent} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={dynamicStyles.catContent}
          style={dynamicStyles.catWrapper}
        >
          {CATEGORIES.map(cat => {
            const selected = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                style={[dynamicStyles.catItem, selected && dynamicStyles.catItemActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <cat.icon size={18} color={selected ? Colors.accent : Colors.muted} />
                <AppText variant="label" style={[dynamicStyles.catName, selected && dynamicStyles.catNameActive]}>{cat.name}</AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={dynamicStyles.trustCard}>
          <View style={dynamicStyles.trustInfo}>
            <AppText variant="label" style={dynamicStyles.trustLabel}>Your Trust Score</AppText>
            <View style={dynamicStyles.scoreRow}>
              <Star size={21} color="#E8A838" fill="#E8A838" />
              <AppText style={dynamicStyles.scoreValue} numberOfLines={1}>{trustStats.rating.toFixed(1)}</AppText>
              <AppText style={dynamicStyles.scoreMax}>/ 5.0</AppText>
            </View>
            <View style={dynamicStyles.verifiedBadge}>
              <ShieldCheck size={14} color={Colors.accent} />
              <AppText style={dynamicStyles.verifiedText}>Verified reliable seller</AppText>
            </View>
          </View>
          <View style={dynamicStyles.trustStats}>
            <AppText style={dynamicStyles.statValue}>{trustStats.sales}</AppText>
            <AppText variant="caption">Sales</AppText>
          </View>
          <View style={dynamicStyles.trustStats}>
            <AppText style={dynamicStyles.statValue}>{trustStats.active}</AppText>
            <AppText variant="caption">Active</AppText>
          </View>
        </View>

        <View style={dynamicStyles.tabs}>
          <MarketTab label="Discover" active={activeTab === 'discover'} onPress={() => setActiveTab('discover')} Colors={Colors} />
          <MarketTab label="My Listings" active={activeTab === 'mine'} onPress={() => setActiveTab('mine')} Colors={Colors} />
          <MarketTab label="Saved" active={activeTab === 'saved'} onPress={() => setActiveTab('saved')} Colors={Colors} />
        </View>

        <View style={dynamicStyles.sectionHeaderRow}>
          <View>
            <AppText variant="label" style={dynamicStyles.sectionEyebrow}>Live Market</AppText>
            <AppText style={dynamicStyles.sectionHeading}>{filteredListings.length} trusted item{filteredListings.length === 1 ? '' : 's'}</AppText>
          </View>
          <Pressable style={dynamicStyles.sortPill} onPress={() => setFiltersOpen(true)}>
            <SlidersHorizontal size={14} color={Colors.accent} />
            <AppText style={dynamicStyles.sortPillText}>{sortLabel(priceSort)}</AppText>
          </Pressable>
        </View>

        {loading ? (
          <View style={dynamicStyles.loadingState}>
            <ActivityIndicator color={Colors.accent} />
            <AppText variant="muted" style={dynamicStyles.loadingText}>Loading marketplace...</AppText>
          </View>
        ) : filteredListings.length ? (
          <View style={dynamicStyles.grid}>
            {filteredListings.map(item => (
              <ListingItem
                key={item.id}
                listing={item}
                onPress={() => setDetailsListing(item)}
                onToggleSaved={() => handleToggleSaved(item)}
                Colors={Colors}
              />
            ))}
          </View>
        ) : (
          <EmptyState
            title="No items found"
            message="Try another category, remove filters, or create the first listing for your neighbourhood."
            action="List an item"
            onAction={() => setCreateOpen(true)}
            Colors={Colors}
          />
        )}

        {isVerifiedSeller ? (
          <View style={dynamicStyles.section}>
            <AppText variant="label" style={dynamicStyles.sectionTitle}>Seller Tools</AppText>
            <ToolRow icon={Tag} title="List New Item" subtitle="Post in under one minute" onPress={() => setCreateOpen(true)} Colors={Colors} />
            <Divider Colors={Colors} />
            <ToolRow icon={Package} title="Inventory Manager" subtitle="Track active, pending, and sold items" onPress={() => setActiveTab('mine')} Colors={Colors} />
            <Divider Colors={Colors} />
            <ToolRow icon={Store} title="Business Profile" subtitle="Build reputation with ratings" onPress={() => Alert.alert('Coming soon', 'Business profile management is in development.')} Colors={Colors} />
            <Divider Colors={Colors} />
            <ToolRow icon={ShoppingBag} title="Safe-Pay Orders" subtitle="Escrow-ready local transactions" onPress={() => setSafePayOnly(true)} Colors={Colors} />
          </View>
        ) : (
          <View style={dynamicStyles.registrationCard}>
            <Store size={24} color={Colors.accent} />
            <View style={dynamicStyles.registrationText}>
              <AppText style={dynamicStyles.registrationTitle}>Become a Verified Seller</AppText>
              <AppText variant="muted" style={dynamicStyles.registrationSub}>Register your business to start listing products on Mazungumzo.</AppText>
            </View>
            <Pressable
              style={dynamicStyles.registerBtn}
              onPress={() => Alert.alert('Business Registration', 'Registration flow is in development. Contact admin for early access.')}
            >
              <AppText style={dynamicStyles.registerBtnText}>Register</AppText>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <FiltersModal
        visible={filtersOpen}
        safePayOnly={safePayOnly}
        priceSort={priceSort}
        onSetSafePayOnly={setSafePayOnly}
        onSetPriceSort={setPriceSort}
        onClose={() => setFiltersOpen(false)}
        onReset={() => {
          setSafePayOnly(false);
          setPriceSort('recommended');
          setSelectedCategory('all');
        }}
        Colors={Colors}
      />

      <CreateListingModal
        visible={createOpen}
        form={form}
        submitting={submitting}
        onChange={setForm}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleSubmitListing}
        onPickImage={handlePickImage}
        Colors={Colors}
      />

      <ListingDetailsModal
        listing={detailsListing}
        onClose={() => setDetailsListing(null)}
        onContact={handleContactSeller}
        onToggleSaved={handleToggleSaved}
        Colors={Colors}
      />
    </Screen>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function ListingItem({ listing, onPress, onToggleSaved, Colors }: any) {
  const styles = createStyles(Colors);
  const isSold = listing.status === 'sold';

  return (
    <Pressable style={styles.listingCard} onPress={onPress}>
      <View style={styles.listingImagePlace}>
        {listing.imageUrl ? <Image source={{ uri: listing.imageUrl }} style={styles.listingImage} /> : <Camera size={28} color={Colors.muted} />}
        <Pressable style={styles.saveButton} onPress={onToggleSaved} hitSlop={10}>
          <Heart size={15} color={listing.isSaved ? '#FFF' : Colors.text} fill={listing.isSaved ? Colors.danger : 'transparent'} />
        </Pressable>
        {listing.isSafePayEnabled && (
          <View style={styles.safePayBadge}>
            <ShieldCheck size={10} color="#FFF" />
            <AppText style={styles.safePayText}>Safe-Pay</AppText>
          </View>
        )}
      </View>

      <View style={styles.listingInfo}>
        <AppText style={styles.listingPrice}>{formatKes(listing.price)}</AppText>
        <AppText variant="label" numberOfLines={1} style={styles.listingTitle}>{listing.title}</AppText>
        <View style={styles.metaRow}>
          <MapPin size={10} color={Colors.muted} />
          <AppText variant="caption" style={styles.locationText}>{listing.location}, {listing.county}</AppText>
        </View>
        <View style={styles.sellerRowSmall}>
          <Star size={10} color="#E8A838" fill="#E8A838" />
          <AppText variant="caption" style={styles.locationText}>{listing.seller.rating.toFixed(1)} · {listing.seller.name}</AppText>
          {listing.seller.verified && <CheckCircle2 size={10} color="#3B82F6" />}
        </View>
        <View style={[styles.statusPill, isSold && styles.statusPillSold]}>
          <AppText style={[styles.statusText, isSold && styles.statusTextSold]}>{listing.status}</AppText>
        </View>
      </View>
    </Pressable>
  );
}

function MarketTab({ label, active, onPress, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <Pressable style={[styles.tab, active && styles.activeTab]} onPress={onPress}>
      <AppText style={[styles.tabText, active && styles.activeTabText]}>{label}</AppText>
    </Pressable>
  );
}

function ToolRow({ icon: Icon, title, subtitle, onPress, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <Pressable style={styles.toolRow} onPress={onPress}>
      <View style={styles.toolIconWrap}>
        <Icon size={19} color={Colors.accent} />
      </View>
      <View style={styles.toolTextWrap}>
        <AppText style={styles.toolTitle}>{title}</AppText>
        <AppText variant="caption" style={styles.toolSubtitle}>{subtitle}</AppText>
      </View>
      <ChevronRight size={18} color={Colors.muted} />
    </Pressable>
  );
}

function EmptyState({ title, message, action, onAction, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconWrap}>
        <Store size={28} color={Colors.accent} />
      </View>
      <AppText style={styles.emptyTitle}>{title}</AppText>
      <AppText variant="muted" style={styles.emptyMessage}>{message}</AppText>
      <Pressable style={styles.primaryButton} onPress={onAction}>
        <Plus size={16} color={Colors.bg} />
        <AppText style={styles.primaryButtonText}>{action}</AppText>
      </Pressable>
    </View>
  );
}

function FiltersModal({ visible, safePayOnly, priceSort, onSetSafePayOnly, onSetPriceSort, onClose, onReset, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.sheet}>
          <ModalHeader title="Marketplace Filters" onClose={onClose} Colors={Colors} />
          <AppText variant="label" style={styles.modalLabel}>Payment safety</AppText>
          <Pressable style={[styles.optionRow, safePayOnly && styles.optionRowActive]} onPress={() => onSetSafePayOnly(!safePayOnly)}>
            <View style={styles.optionTextWrap}>
              <AppText style={styles.optionTitle}>Safe-Pay only</AppText>
              <AppText variant="caption">Show escrow-ready listings with trusted seller checks.</AppText>
            </View>
            {safePayOnly && <CheckCircle2 size={20} color={Colors.accent} />}
          </Pressable>

          <AppText variant="label" style={styles.modalLabel}>Sort listings</AppText>
          {(['recommended', 'newest', 'low_high', 'high_low'] as PriceSort[]).map(option => (
            <Pressable key={option} style={[styles.optionRow, priceSort === option && styles.optionRowActive]} onPress={() => onSetPriceSort(option)}>
              <AppText style={styles.optionTitle}>{sortLabel(option)}</AppText>
              {priceSort === option && <CheckCircle2 size={20} color={Colors.accent} />}
            </Pressable>
          ))}

          <View style={styles.modalActions}>
            <Pressable style={styles.secondaryButton} onPress={onReset}>
              <AppText style={styles.secondaryButtonText}>Reset</AppText>
            </Pressable>
            <Pressable style={styles.primaryButtonWide} onPress={onClose}>
              <AppText style={styles.primaryButtonText}>Apply filters</AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function CreateListingModal({ visible, form, submitting, onChange, onClose, onSubmit, onPickImage, Colors }: any) {
  const styles = createStyles(Colors);
  const setValue = (key: string, value: any) => onChange({ ...form, [key]: value });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.sheetLarge}>
          <ModalHeader title="List New Item" onClose={onClose} Colors={Colors} />
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContent}>
            <Pressable style={styles.photoUploader} onPress={onPickImage}>
              {form.imageUri ? (
                <Image source={{ uri: form.imageUri }} style={styles.previewImage} />
              ) : (
                <>
                  <Camera size={24} color={Colors.accent} />
                  <AppText style={styles.photoTitle}>Add photos</AppText>
                  <AppText variant="caption" style={styles.photoHint}>Tap to select an image</AppText>
                </>
              )}
            </Pressable>

            <FormInput label="Item title" value={form.title} placeholder="e.g. Samsung TV 43 inch" onChangeText={(v: string) => setValue('title', v)} Colors={Colors} />
            <FormInput label="Price in KES" value={form.price} placeholder="e.g. 24500" keyboardType="numeric" onChangeText={(v: string) => setValue('price', v)} Colors={Colors} />
            <FormInput label="Location" value={form.location} placeholder="e.g. Westlands, Nairobi" onChangeText={(v: string) => setValue('location', v)} Colors={Colors} />

            <AppText variant="label" style={styles.inputLabel}>Category</AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.formCategoryRow}>
              {CATEGORIES.filter(cat => cat.id !== 'all').map(cat => (
                <Pressable
                  key={cat.id}
                  style={[styles.formCategoryChip, form.category === cat.id && styles.catItemActive]}
                  onPress={() => setValue('category', cat.id)}
                >
                  <cat.icon size={16} color={form.category === cat.id ? Colors.accent : Colors.muted} />
                  <AppText style={[styles.formCategoryText, form.category === cat.id && styles.catNameActive]}>{cat.name}</AppText>
                </Pressable>
              ))}
            </ScrollView>

            <FormInput
              label="Description"
              value={form.description}
              placeholder="Describe condition, delivery, and proof of ownership..."
              multiline
              onChangeText={(v: string) => setValue('description', v)}
              Colors={Colors}
            />

            <Pressable style={[styles.optionRow, form.isSafePayEnabled && styles.optionRowActive]} onPress={() => setValue('isSafePayEnabled', !form.isSafePayEnabled)}>
              <View style={styles.optionTextWrap}>
                <AppText style={styles.optionTitle}>Enable Mazungumzo Safe-Pay</AppText>
                <AppText variant="caption">Recommended for buyer confidence.</AppText>
              </View>
              {form.isSafePayEnabled && <CheckCircle2 size={20} color={Colors.accent} />}
            </Pressable>

            <Pressable style={[styles.primaryButtonWide, submitting && styles.buttonDisabled]} onPress={onSubmit} disabled={submitting}>
              {submitting ? <ActivityIndicator color={Colors.bg} /> : <AppText style={styles.primaryButtonText}>Publish listing</AppText>}
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function ListingDetailsModal({ listing, onClose, onContact, onToggleSaved, Colors }: any) {
  if (!listing) return null;
  const styles = createStyles(Colors);

  return (
    <Modal visible={!!listing} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.sheetLarge}>
          <ModalHeader title="Listing Details" onClose={onClose} Colors={Colors} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.detailImageWrap}>
              {listing.imageUrl ? <Image source={{ uri: listing.imageUrl }} style={styles.detailImage} /> : <Camera size={36} color={Colors.muted} />}
              {listing.isSafePayEnabled && (
                <View style={styles.detailSafePayBadge}>
                  <ShieldCheck size={14} color="#FFF" />
                  <AppText style={styles.safePayText}>Safe-Pay protected</AppText>
                </View>
              )}
            </View>

            <View style={styles.detailsBody}>
              <View style={styles.detailsTitleRow}>
                <View style={styles.detailsTitleWrap}>
                  <AppText style={styles.detailPrice}>{formatKes(listing.price)}</AppText>
                  <AppText style={styles.detailTitle}>{listing.title}</AppText>
                </View>
                <Pressable style={styles.detailSaveButton} onPress={() => onToggleSaved(listing)}>
                  <Heart size={18} color={listing.isSaved ? '#FFF' : Colors.text} fill={listing.isSaved ? Colors.danger : 'transparent'} />
                </Pressable>
              </View>

              <View style={styles.detailMetaCard}>
                <MapPin size={16} color={Colors.accent} />
                <AppText style={styles.detailMetaText}>{listing.location}, {listing.county}</AppText>
              </View>

              <AppText variant="label" style={styles.detailSectionLabel}>Description</AppText>
              <AppText style={styles.descriptionText}>{listing.description}</AppText>

              <AppText variant="label" style={styles.detailSectionLabel}>Seller</AppText>
              <View style={styles.sellerCard}>
                <View style={[styles.sellerAvatar, { backgroundColor: getAvatarColor(listing.seller.name) }]}>
                  <AppText style={styles.sellerInitial}>{listing.seller.name.slice(0, 1).toUpperCase()}</AppText>
                </View>
                <View style={styles.sellerInfo}>
                  <View style={styles.sellerNameRow}>
                    <AppText style={styles.sellerName}>{listing.seller.name}</AppText>
                    {listing.seller.verified && <CheckCircle2 size={14} color="#3B82F6" />}
                  </View>
                  <AppText variant="caption">{listing.seller.rating.toFixed(1)} rating · {listing.seller.totalSales} sales</AppText>
                </View>
              </View>

              <Pressable style={styles.primaryButtonWide} onPress={() => onContact(listing)}>
                <MessageCircle size={17} color={Colors.bg} />
                <AppText style={styles.primaryButtonText}>Message seller</AppText>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function ModalHeader({ title, onClose, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.modalHeader}>
      <AppText style={styles.modalTitle}>{title}</AppText>
      <Pressable style={styles.modalCloseButton} onPress={onClose}>
        <X size={18} color={Colors.text} />
      </Pressable>
    </View>
  );
}

function FormInput({ label, multiline, style, Colors, ...props }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.inputWrap}>
      <AppText variant="label" style={styles.inputLabel}>{label}</AppText>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor={Colors.muted}
        style={[styles.formInput, multiline && styles.formInputMultiline, style]}
      />
    </View>
  );
}

const Divider = ({ Colors }: any) => <View style={{ height: 1, backgroundColor: Colors.border }} />;

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalizeListing(raw: any): MarketplaceListing {
  return {
    id: String(raw.id),
    title: raw.title,
    description: raw.description ?? '',
    price: Number(raw.price ?? 0),
    currency: raw.currency ?? 'KES',
    category: raw.category ?? 'electronics',
    location: raw.location ?? raw.area ?? 'Kenya',
    county: raw.county ?? inferCounty(raw.location ?? ''),
    status: raw.status ?? 'active',
    isSafePayEnabled: Boolean(raw.isSafePayEnabled ?? raw.is_safe_pay_enabled),
    isMine: Boolean(raw.isMine ?? raw.is_mine),
    isSaved: Boolean(raw.isSaved ?? raw.is_saved),
    createdAt: raw.createdAt ?? raw.created_at ?? new Date().toISOString(),
    imageUrl: raw.imageUrl ?? raw.image_url ?? raw.primary_image,
    seller: {
      id: String(raw.seller?.id ?? raw.seller_id ?? 'seller'),
      name: raw.seller?.name ?? raw.seller_name ?? 'Mazungumzo Seller',
      phone: raw.seller?.phone,
      avatar: raw.seller?.avatar,
      verified: Boolean(raw.business?.is_verified),
      rating: Number(raw.seller?.rating || raw.seller_rating || 4.5),
      totalSales: Number(raw.seller?.totalSales || raw.seller?.total_sales || raw.seller_sales || 0),
    },
  };
}

function formatKes(value: number) {
  return `KES ${Math.round(value).toLocaleString('en-KE')}`;
}

function inferCounty(location: string) {
  const lower = location.toLowerCase();
  if (lower.includes('juja') || lower.includes('thika') || lower.includes('ruiru')) return 'Kiambu';
  if (lower.includes('mombasa') || lower.includes('nyali')) return 'Mombasa';
  if (lower.includes('kisumu')) return 'Kisumu';
  if (lower.includes('nakuru')) return 'Nakuru';
  return 'Nairobi';
}

function sortLabel(value: PriceSort) {
  switch (value) {
    case 'low_high': return 'Price: low to high';
    case 'high_low': return 'Price: high to low';
    case 'newest': return 'Newest first';
    default: return 'Recommended';
  }
}

// ── Styles ───────────────────────────────────────────────────────────────────

const createStyles = (Colors: any) => StyleSheet.create({
  content: {
    paddingBottom: 120,
  },
  searchSection: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.surface,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    marginLeft: 10,
    fontSize: 15,
  },
  filterBtn: {
    width: 48,
    height: 48,
    backgroundColor: Colors.surface,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterBtnActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent,
  },
  catWrapper: {
    marginBottom: Spacing.md,
  },
  catContent: {
    paddingHorizontal: Spacing.lg,
    gap: 12,
  },
  catItem: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catItemActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent,
  },
  catIcon: {
    fontSize: 16,
  },
  catName: {
    fontSize: 13,
    color: Colors.text,
  },
  catNameActive: {
    color: Colors.accent,
    fontWeight: '800',
  },
  trustCard: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    borderRadius: 32,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    minHeight: 132,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  trustInfo: {
    flex: 1,
    minWidth: 0,
  },
  trustLabel: {
    fontSize: 10,
    lineHeight: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: Colors.muted,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
    marginBottom: 6,
  },
  scoreValue: {
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 36,
    color: Colors.text,
  },
  scoreMax: {
    fontSize: 14,
    lineHeight: 18,
    opacity: 0.5,
    color: Colors.text,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  verifiedText: {
    color: Colors.accent,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
  trustStats: {
    backgroundColor: Colors.surface2,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
    minWidth: 66,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: 10,
    marginBottom: Spacing.md,
    marginTop: 10,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeTab: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent + '33',
  },
  tabText: {
    color: Colors.muted,
    fontWeight: '700',
    fontSize: 13,
  },
  activeTabText: {
    color: Colors.accent,
  },
  sectionHeaderRow: {
    paddingHorizontal: Spacing.lg,
    marginTop: 4,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionEyebrow: {
    color: Colors.accent,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
    color: Colors.text,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 10,
    maxWidth: 160,
  },
  sortPillText: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '800',
  },
  loadingState: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  listingCard: {
    flexGrow: 1,
    flexBasis: '46%',
    maxWidth: '48%',
    backgroundColor: Colors.surface,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listingImagePlace: {
    height: 140,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingImage: {
    width: '100%',
    height: '100%',
  },
  saveButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  safePayBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#0D9488',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  safePayText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  listingInfo: {
    padding: 12,
    gap: 2,
  },
  listingPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.accent,
  },
  listingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  sellerRowSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    fontSize: 11,
    color: Colors.muted,
  },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.accentDim,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  statusPillSold: {
    backgroundColor: Colors.danger + '1A',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: Colors.accent,
  },
  statusTextSold: {
    color: Colors.danger,
  },
  emptyState: {
    margin: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: 28,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  emptyIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  emptyMessage: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 18,
  },
  section: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    borderRadius: 28,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 12,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: 12,
  },
  toolIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 15,
    backgroundColor: Colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolTextWrap: {
    flex: 1,
  },
  toolTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  toolSubtitle: {
    marginTop: 2,
    fontSize: 11,
    color: Colors.muted,
  },
  registrationCard: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  registrationText: {
    flex: 1,
  },
  registrationTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  registrationSub: {
    fontSize: 12,
    marginTop: 2,
  },
  registerBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  registerBtnText: {
    color: Colors.bg,
    fontWeight: '800',
    fontSize: 12,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    maxHeight: '80%',
  },
  sheetLarge: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  modalLabel: {
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.md,
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  optionRowActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentDim,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryButtonText: {
    fontWeight: '800',
    color: Colors.text,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: 18,
    paddingHorizontal: 18,
    backgroundColor: Colors.accent,
  },
  primaryButtonWide: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    borderRadius: 18,
    paddingHorizontal: 18,
    backgroundColor: Colors.accent,
    marginTop: Spacing.md,
  },
  primaryButtonText: {
    color: Colors.bg,
    fontWeight: '900',
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  formContent: {
    paddingBottom: Spacing.xl,
  },
  photoUploader: {
    minHeight: 118,
    borderRadius: 24,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  photoTitle: {
    fontWeight: '900',
    marginTop: 8,
    color: Colors.text,
  },
  photoHint: {
    textAlign: 'center',
    marginTop: 4,
    color: Colors.muted,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  inputWrap: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 8,
    fontSize: 10,
  },
  formInput: {
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    color: Colors.text,
    fontSize: 14,
  },
  formInputMultiline: {
    minHeight: 108,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  formCategoryRow: {
    gap: 10,
    marginBottom: Spacing.md,
  },
  formCategoryChip: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface2,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  formCategoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  detailImageWrap: {
    height: 230,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailImage: {
    width: '100%',
    height: '100%',
  },
  detailSafePayBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#0D9488',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
  },
  detailsBody: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  detailsTitleRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  detailsTitleWrap: {
    flex: 1,
  },
  detailPrice: {
    color: Colors.accent,
    fontSize: 24,
    fontWeight: '900',
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginTop: 4,
    color: Colors.text,
  },
  detailSaveButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  detailMetaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 18,
    backgroundColor: Colors.surface2,
    marginTop: Spacing.md,
  },
  detailMetaText: {
    fontWeight: '700',
    color: Colors.text,
  },
  detailSectionLabel: {
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.lg,
    marginBottom: 8,
  },
  descriptionText: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sellerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerInitial: {
    color: '#17110A',
    fontWeight: '900',
  },
  sellerInfo: {
    flex: 1,
  },
  sellerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sellerName: {
    fontWeight: '900',
    color: Colors.text,
  },
});

const SAMPLE_LISTINGS: MarketplaceListing[] = [
  {
    id: 'listing-001',
    title: 'iPhone 13 Pro - 128GB',
    description: 'Clean iPhone 13 Pro, 128GB, Sierra Blue. Battery health 89%. Comes with original box and cable. Receipt available.',
    price: 68000,
    currency: 'KES',
    category: 'electronics',
    location: 'Westlands',
    county: 'Nairobi',
    status: 'active',
    isSafePayEnabled: true,
    isMine: false,
    isSaved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=900&auto=format&fit=crop&q=80',
    seller: {
      id: 'seller-001',
      name: 'PetniqueKe',
      phone: '+16505553434',
      verified: true,
      rating: 4.9,
      totalSales: 28,
    },
  },
  {
    id: 'listing-002',
    title: 'Coffee Table - Solid Teak',
    description: 'Handmade teak coffee table in excellent condition. Ideal for apartments in Kilimani, Kileleshwa, Lavington, or Westlands.',
    price: 12500,
    currency: 'KES',
    category: 'furniture',
    location: 'Kilimani',
    county: 'Nairobi',
    status: 'active',
    isSafePayEnabled: false,
    isMine: false,
    isSaved: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1532372320978-9d4d42bb13f2?w=900&auto=format&fit=crop&q=80',
    seller: {
      id: 'seller-002',
      name: 'Amani Homes',
      verified: true,
      rating: 4.7,
      totalSales: 64,
    },
  },
  {
    id: 'listing-003',
    title: 'PS5 Controller - New',
    description: 'Brand new DualSense controller. Sealed, with warranty. Can deliver around CBD, Ngara, Parklands, and South B.',
    price: 8500,
    currency: 'KES',
    category: 'electronics',
    location: 'CBD',
    county: 'Nairobi',
    status: 'active',
    isSafePayEnabled: true,
    isMine: false,
    isSaved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=900&auto=format&fit=crop&q=80',
    seller: {
      id: 'seller-003',
      name: 'GameHub Kenya',
      verified: true,
      rating: 4.8,
      totalSales: 117,
    },
  },
];

export default MarketplaceScreen;
