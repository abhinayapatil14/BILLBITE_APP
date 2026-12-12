import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import {
  AddSubModal,
  PopCard,
  PptPressable,
  SubscriptionRow,
} from '../components';
import { formatRupees, useSubscriptions } from '../hooks';
import { operationColors } from '../theme/operationColors';
import { getAppVisual } from '../theme/appVisuals';

const sortOptions = [
  ['cost', '🔥 Highest Cost'],
  ['renewal', '⏰ Renewing Soon'],
  ['usage', '📉 Least Used'],
];

const categories = [
  { key: 'OTT', color: colors.primary },
  { key: 'Music', color: colors.positive },
  { key: 'AI & Cloud', color: colors.violet },
];

function MySubsScreen({ onNavigate }) {
  const {
    subscriptions,
    summary,
    addSubscription,
    toggleSubscription,
    cancelSubscription,
    remindSubscription,
  } = useSubscriptions();
  const [view, setView] = useState('list');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('cost');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState(13);
  const barValues = useRef(categories.map(() => new Animated.Value(0))).current;

  const categoryTotals = useMemo(() => {
    const activePaid = subscriptions.filter(
      (item) => item.status === 'paid' && !item.cancelled && !item.paused,
    );
    const total = activePaid.reduce((sum, item) => sum + item.monthlyCost, 0);
    const amounts = [
      activePaid
        .filter((item) => ['Streaming', 'Video'].includes(item.category))
        .reduce((sum, item) => sum + item.monthlyCost, 0),
      activePaid
        .filter((item) => item.category === 'Music')
        .reduce((sum, item) => sum + item.monthlyCost, 0),
      activePaid
        .filter((item) => !['Streaming', 'Video', 'Music'].includes(item.category))
        .reduce((sum, item) => sum + item.monthlyCost, 0),
    ];
    return amounts.map((amount) => ({
      amount,
      percent: total > 0 ? (amount / total) * 100 : 0,
    }));
  }, [subscriptions]);

  useEffect(() => {
    const animations = barValues.map((value, index) => {
      value.setValue(0);
      return Animated.timing(value, {
        toValue: categoryTotals[index].percent,
        duration: 650,
        delay: index * 90,
        useNativeDriver: false,
      });
    });
    const animation = Animated.parallel(animations);
    animation.start();
    return () => animation.stop();
  }, [barValues, categoryTotals]);

  const visibleSubscriptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const active = subscriptions.filter(
      (item) =>
        !item.cancelled &&
        (!normalizedQuery ||
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.category.toLowerCase().includes(normalizedQuery)),
    );
    return active.sort((first, second) => {
      if (sortBy === 'renewal') {
        return (first.renewalDay || 99) - (second.renewalDay || 99);
      }
      if (sortBy === 'usage') {
        const usageRank = { Unused: 0, Low: 1, Medium: 2, High: 3 };
        return usageRank[first.usage] - usageRank[second.usage];
      }
      return second.monthlyCost - first.monthlyCost;
    });
  }, [query, sortBy, subscriptions]);

  const daySubscriptions = subscriptions.filter(
    (item) => item.renewalDay === selectedDay && !item.cancelled,
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>My Subscriptions 💳</Text>
        <Text style={styles.subtitle}>Every plan, one clear picture.</Text>

        <View style={styles.viewToggle}>
          <ViewToggle
            active={view === 'list'}
            label="List View"
            onPress={() => setView('list')}
          />
          <ViewToggle
            active={view === 'calendar'}
            label="Billing Calendar"
            onPress={() => setView('calendar')}
          />
        </View>

        <PopCard style={styles.summaryCard}>
          <View style={styles.summaryHead}>
            <View>
              <Text style={styles.overline}>TOTAL MONTHLY SPEND</Text>
              <Text style={styles.monthlyTotal}>{formatRupees(summary.monthlySpend)}<Text style={styles.monthUnit}>/mo</Text></Text>
            </View>
            <View style={styles.annualPill}>
              <Text style={styles.annualLabel}>YEARLY</Text>
              <Text style={styles.annualValue}>{formatRupees(summary.annualProjection)}/yr</Text>
            </View>
          </View>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Monthly breakdown</Text>
            <Text style={styles.chartTotal}>{formatRupees(summary.monthlySpend)}</Text>
          </View>
          <View style={styles.barTrack}>
            {categories.map((category, index) => (
              <Animated.View
                key={category.key}
                style={{
                  ...styles.barSegment,
                  backgroundColor: category.color,
                  width: barValues[index].interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
                }}
              />
            ))}
          </View>
          <View style={styles.legend}>
            {categories.map((category, index) => (
              <View key={category.key} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: category.color }]} />
                <Text style={styles.legendText}>{category.key}</Text>
                <Text style={styles.legendAmount}>
                  {formatRupees(categoryTotals[index].amount)}
                </Text>
              </View>
            ))}
          </View>
        </PopCard>

        {view === 'list' ? (
          <>
            <View style={styles.searchWrap}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                onChangeText={setQuery}
                placeholder="Search subscriptions or categories..."
                placeholderTextColor={colors.subtle}
                style={styles.searchInput}
                value={query}
              />
              {query ? (
                <PptPressable onPress={() => setQuery('')} style={styles.clearButton}>
                  <Text style={styles.clearSearch}>×</Text>
                </PptPressable>
              ) : null}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sortRow}
            >
              {sortOptions.map(([key, label]) => (
                <PptPressable
                  key={key}
                  onPress={() => setSortBy(key)}
                  style={[styles.sortChip, sortBy === key && styles.sortChipActive]}
                >
                  <Text
                    style={[
                      styles.sortText,
                      sortBy === key && styles.sortTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </PptPressable>
              ))}
            </ScrollView>
            <View style={styles.listHeading}>
              <Text style={styles.sectionTitle}>All subscriptions</Text>
              <Text style={styles.countText}>{visibleSubscriptions.length} plans</Text>
            </View>
            {visibleSubscriptions.map((item, index) => (
              <SubscriptionRow
                key={item.id}
                subscription={item}
                onToggle={toggleSubscription}
                onCancel={cancelSubscription}
                onRemind={remindSubscription}
                onPress={() => onNavigate('detail', item.id)}
                delay={index * 35}
              />
            ))}
            {visibleSubscriptions.length === 0 ? (
              <Text style={styles.emptyState}>No matches. Try another search.</Text>
            ) : null}
            <PptPressable
              onPress={() => setModalVisible(true)}
              style={styles.addSubscription}
            >
              <Text style={styles.addSubscriptionText}>＋ Add Sub</Text>
            </PptPressable>
          </>
        ) : (
          <BillingCalendar
            daySubscriptions={daySubscriptions}
            onCancel={cancelSubscription}
            onNavigate={onNavigate}
            onRemind={remindSubscription}
            onSelectDay={setSelectedDay}
            onToggle={toggleSubscription}
            selectedDay={selectedDay}
            subscriptions={subscriptions}
          />
        )}
      </ScrollView>
      <AddSubModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={addSubscription}
      />
    </SafeAreaView>
  );
}

function ViewToggle({ active, label, onPress }) {
  return (
    <PptPressable
      onPress={onPress}
      style={[styles.toggle, active && styles.toggleActive]}
    >
      <Text style={[styles.toggleText, active && styles.toggleTextActive]}>
        {label}
      </Text>
    </PptPressable>
  );
}

function BillingCalendar({
  subscriptions,
  selectedDay,
  onSelectDay,
  daySubscriptions,
  onToggle,
  onCancel,
  onRemind,
  onNavigate,
}) {
  const renewalsByDay = subscriptions
    .filter((item) => item.renewalDay && !item.cancelled)
    .reduce((daysByDate, item) => {
      const currentItems = daysByDate[item.renewalDay] || [];
      return {
        ...daysByDate,
        [item.renewalDay]: [...currentItems, item],
      };
    }, {});
  const days = Array.from({ length: 31 }, (_, index) => index + 1);

  return (
    <PopCard style={styles.calendarCard}>
      <Text style={styles.calendarTitle}>December 2026 Renewals</Text>
      <Text style={styles.calendarSubtitle}>Tap a date to see what’s coming up.</Text>
      <View style={styles.weekdays}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <Text key={`${day}-${index}`} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>
      <View style={styles.calendarGrid}>
        {Array.from({ length: 2 }, (_, index) => (
          <View key={`leading-empty-${index}`} style={styles.calendarDay} />
        ))}
        {days.map((day) => {
          const selected = day === selectedDay;
          const renewalItems = renewalsByDay[day] || [];
          return (
            <PptPressable
              key={day}
              onPress={() => onSelectDay(day)}
              style={[
                styles.calendarDay,
                selected && styles.calendarDaySelected,
              ]}
            >
              <Text
                style={[
                  styles.calendarDayText,
                  selected && styles.calendarDayTextSelected,
                ]}
              >
                {day}
              </Text>
              {renewalItems.length ? (
                <View style={styles.renewalDots}>
                  {renewalItems.slice(0, 3).map((item) => (
                    <View
                      key={item.id}
                      style={[
                        styles.renewalDot,
                        {
                          backgroundColor: getAppVisual(
                            item.name,
                            item.category,
                            item.icon,
                            item.iconColor,
                          ).accent,
                        },
                      ]}
                    />
                  ))}
                </View>
              ) : null}
            </PptPressable>
          );
        })}
      </View>
      <View style={styles.selectedDayHeading}>
        <Text style={styles.selectedDayTitle}>December {selectedDay}</Text>
        <Text style={styles.countText}>
          {daySubscriptions.length} {daySubscriptions.length === 1 ? 'renewal' : 'renewals'}
        </Text>
      </View>
      {daySubscriptions.length ? (
        daySubscriptions.map((item, index) => (
          <SubscriptionRow
            key={item.id}
            delay={index * 35}
            onCancel={onCancel}
            onPress={() => onNavigate('detail', item.id)}
            onRemind={onRemind}
            onToggle={onToggle}
            subscription={item}
          />
        ))
      ) : (
        <Text style={styles.noRenewals}>Nothing scheduled for this date.</Text>
      )}
    </PopCard>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 13,
    paddingBottom: 26,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  viewToggle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 18,
    padding: 4,
  },
  toggle: {
    alignItems: 'center',
    borderRadius: 9,
    flex: 1,
    paddingVertical: 10,
  },
  toggleActive: {
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.border,
    borderWidth: 1,
  },
  toggleText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  toggleTextActive: {
    color: operationColors.primary.secondary,
  },
  summaryCard: {
    marginTop: 15,
    padding: 16,
  },
  summaryHead: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overline: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  monthlyTotal: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 4,
  },
  monthUnit: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  annualPill: {
    alignItems: 'flex-end',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  annualLabel: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  annualValue: {
    color: operationColors.primary.secondary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },
  chartHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 19,
  },
  chartTitle: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  chartTotal: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
  barTrack: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 5,
    flexDirection: 'row',
    height: 9,
    overflow: 'hidden',
    width: '100%',
  },
  barSegment: {
    height: '100%',
  },
  legend: {
    gap: 7,
    marginTop: 12,
  },
  legendItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  legendDot: {
    borderRadius: 3,
    height: 7,
    marginRight: 7,
    width: 7,
  },
  legendText: {
    color: colors.muted,
    flex: 1,
    fontSize: 10,
  },
  legendAmount: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
  searchWrap: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 19,
    paddingHorizontal: 12,
  },
  searchIcon: {
    color: colors.muted,
    fontSize: 25,
    marginRight: 8,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 12,
    minHeight: 46,
    paddingVertical: 0,
  },
  clearSearch: {
    color: colors.muted,
    fontSize: 21,
  },
  clearButton: {
    paddingLeft: 8,
  },
  sortRow: {
    gap: 8,
    paddingVertical: 12,
  },
  sortChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  sortChipActive: {
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.border,
  },
  sortText: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
  },
  sortTextActive: {
    color: operationColors.primary.secondary,
  },
  listHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 11,
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  countText: {
    color: colors.muted,
    fontSize: 10,
  },
  emptyState: {
    color: colors.muted,
    fontSize: 12,
    padding: 25,
    textAlign: 'center',
  },
  addSubscription: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.border,
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 3,
    paddingVertical: 14,
  },
  addSubscriptionText: {
    color: operationColors.primary.secondary,
    fontSize: 13,
    fontWeight: '800',
  },
  calendarCard: {
    marginTop: 16,
    padding: 16,
  },
  calendarTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  calendarSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  weekdays: {
    flexDirection: 'row',
    marginTop: 20,
  },
  weekday: {
    color: colors.subtle,
    flex: 1,
    fontSize: 10,
    fontWeight: '800',
    paddingBottom: 7,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    alignItems: 'center',
    height: 42,
    justifyContent: 'center',
    marginBottom: 2,
    position: 'relative',
    width: `${100 / 7}%`,
  },
  calendarDaySelected: {
    backgroundColor: operationColors.primary.accent,
    borderRadius: 13,
  },
  calendarDayText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  calendarDayTextSelected: {
    color: colors.background,
    fontWeight: '800',
  },
  renewalDots: {
    bottom: 3,
    flexDirection: 'row',
    gap: 2,
    position: 'absolute',
  },
  renewalDot: {
    backgroundColor: colors.warning,
    borderRadius: 3,
    height: 5,
    width: 5,
  },
  selectedDayHeading: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 15,
  },
  selectedDayTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  calendarItem: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: 12,
  },
  calendarItemIcon: {
    alignItems: 'center',
    borderRadius: 10,
    height: 36,
    justifyContent: 'center',
    marginRight: 10,
    width: 36,
  },
  calendarItemGlyph: {
    fontSize: 17,
    fontWeight: '800',
  },
  calendarItemCopy: {
    flex: 1,
  },
  calendarItemName: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  calendarItemCategory: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 3,
  },
  calendarItemPrice: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  noRenewals: {
    color: colors.muted,
    fontSize: 11,
    paddingVertical: 18,
    textAlign: 'center',
  },
});

export default MySubsScreen;
