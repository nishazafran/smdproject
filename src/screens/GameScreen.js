// GameScreen.js - the actual game. It connects the UI to the rules in gameLogic.js.
//
// State:   game (everything about the match), jackCard (waiting for suit/value choice),
//          toast (small warning), saveStatus (Firebase save result)
// Effects: 1) AI plays after a delay  2) save result to Firebase at the end
//          3) hide toast  4) allow leaving without a warning once the game is over
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Modal, Pressable, Alert, StyleSheet, useWindowDimensions } from 'react-native';
import { colors, SUITS } from '../theme';
import {
  newGame, startRound, playCard, drawAction, takeSkip, aiMove,
  getPlayableCards, isPlayable, demandText, TARGET, VALUES, SUIT_KEYS,
} from '../gameLogic';
import { saveGameResult } from '../firebase';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Sticker from '../components/Sticker';
import PlayingCard from '../components/PlayingCard';
import CuteButton from '../components/CuteButton';
import Bouncy from '../components/Bouncy';
import Pulse from '../components/Pulse';
import Mascot from '../components/Mascot';
import Confetti from '../components/Confetti';

export default function GameScreen({ route, navigation }) {
  const config = route.params.config;
  const [game, setGame] = useState(() => newGame(config.name, config.ai));
  const [jackCard, setJackCard] = useState(null);
  const [toast, setToast] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const leavingRef = useRef(false); // true = leaving is allowed without asking

  const meIndex = game.players.findIndex((p) => !p.isAI);
  const me = game.players[meIndex];
  const opp = game.players.find((p) => p.isAI);
  const myTurn = game.phase === 'playing' && game.current === meIndex;
  const topCard = game.discard[game.discard.length - 1];
  const myPlayable = myTurn ? getPlayableCards(game, meIndex).map((c) => c.id) : [];
  const canCancelSkip = myTurn && game.pendingSkip && myPlayable.length > 0;
  const shouldDraw = myTurn && !game.pendingSkip && (game.pendingDraw > 0 || myPlayable.length === 0);
  const rr = game.roundResult;

  // ---- Effect 1: AI turn + automatic skip ----
  useEffect(() => {
    if (game.phase !== 'playing') return;
    const current = game.players[game.current];
    let timer;
    if (current.isAI) {
      timer = setTimeout(() => {
        const move = aiMove(game);
        if (move.type === 'play') setGame(playCard(game, move.cardId, move.demand));
        else if (move.type === 'draw') setGame(drawAction(game));
        else setGame(takeSkip(game));
      }, 1400);
    } else if (game.pendingSkip && getPlayableCards(game, game.current).length === 0) {
      timer = setTimeout(() => setGame(takeSkip(game)), 1400); // human has no 8 -> skipped
    }
    return () => clearTimeout(timer);
  }, [game]);

  // ---- Effect 2: save to Firebase when the whole game is over ----
  useEffect(() => {
    if (game.phase !== 'gameOver') return;
    setSaveStatus('saving');
    saveGameResult({
      playerName: me.name,
      opponentName: opp.name,
      humanWon: game.winnerId === 'human',
      scores: game.players.map((p) => ({ name: p.name, score: p.score })),
      rounds: game.round,
    })
      .then(() => setSaveStatus('saved'))
      .catch(() => setSaveStatus('failed'));
  }, [game.phase]);

  // ---- Effect 3: hide the toast ----
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  // ---- Effect 4 + 5: ask before leaving a running game (navigation guard) ----
  useEffect(() => {
    leavingRef.current = game.phase === 'gameOver';
  }, [game.phase]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (leavingRef.current) return; // allowed
      e.preventDefault(); // stop leaving...
      Alert.alert('Leave game?', 'Your current game will be lost.', [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave', style: 'destructive',
          onPress: () => { leavingRef.current = true; navigation.dispatch(e.data.action); },
        },
      ]);
    });
    return unsubscribe;
  }, [navigation]);

  // ---- Human actions ----
  const onCardPress = (card) => {
    if (!myTurn) return setToast('Wait for your turn 🌸');
    if (!isPlayable(game, card)) {
      if (game.pendingDraw > 0) return setToast(game.pendingType === 'two' ? 'Play a 2 to stack, or draw!' : 'Play an Ace to stack, or draw!');
      if (game.pendingSkip) return setToast('Only an 8 can cancel the skip!');
      return setToast('Match the suit or the value 🎀');
    }
    if (card.value === 'J') return setJackCard(card);
    setGame(playCard(game, card.id));
  };

  const onDraw = () => {
    if (!myTurn) return setToast('Wait for your turn 🌸');
    if (game.pendingSkip) return setToast('Play an 8 or take the skip');
    const next = drawAction(game);
    if (next === game) return setToast('You have a playable card!');
    setGame(next);
  };

  const pickDemand = (demand) => {
    setGame(playCard(game, jackCard.id, demand));
    setJackCard(null);
  };

  const restart = () => {
    setSaveStatus('');
    setJackCard(null);
    setGame(newGame(config.name, config.ai));
  };

  const confirmRestart = () =>
    Alert.alert('Restart game?', 'All scores will be reset.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Restart', onPress: restart },
    ]);

  const goTo = (screenName) => {
    leavingRef.current = true;
    navigation.navigate('Tabs', { screen: screenName });
  };

  // ---- Text helpers ----
  const turnText = () => {
    if (game.phase !== 'playing') return 'Round over!';
    if (myTurn) {
      if (game.pendingDraw > 0) return `Stack a ${game.pendingType === 'two' ? '2' : 'Ace'} or draw ${game.pendingDraw}!`;
      if (game.pendingSkip) return canCancelSkip ? 'Play an 8 or take the skip' : 'You are skipped...';
      return 'Your turn ✨';
    }
    return `${game.players[game.current].name} is thinking...`;
  };

  const oppBubble = () => {
    if (game.phase === 'gameOver') return game.winnerId === 'human' ? 'Well played! 😭' : 'I win! 🎉';
    if (game.phase === 'roundEnd') return rr && rr.winnerId === 'human' ? 'Ouch! 😵' : 'Yay! 😋';
    if (myTurn && game.pendingDraw > 0) return 'Hehe, draw! 😈';
    if (!myTurn) return 'Hmm... 🤔';
    if (opp.hand.length <= 2) return 'Almost out! 😬';
    return 'Your move! 😊';
  };

  const roundTitle = () => {
    if (!rr) return '';
    const winner = game.players.find((p) => p.id === rr.winnerId);
    const you = winner.id === 'human';
    if (rr.by === 'seven') return you ? 'You played 7♥!' : `${winner.name} played 7♥!`;
    return you ? 'You emptied your hand! 🎉' : `${winner.name} emptied their hand`;
  };

  const gameWinner = game.players.find((p) => p.id === game.winnerId);
  const tilt = ((topCard.id.charCodeAt(0) + topCard.id.charCodeAt(1) * 3) % 15) - 7; // small random-looking angle

  return (
    <Screen>
      <Header
        title={`Round ${game.round}`}
        onBack={() => navigation.goBack()}
        right={
          <Pressable onPress={confirmRestart}>
            <Sticker color={colors.butter} radius={22} offset={4}>
              <View style={styles.roundBtn}><Text style={{ fontSize: 18 }}>🔄</Text></View>
            </Sticker>
          </Pressable>
        }
      />

      {/* ---------- Opponent panel ---------- */}
      <Sticker color={colors.lilac} radius={24} style={{ marginHorizontal: 14 }} innerStyle={{ padding: 10 }}>
        <View style={styles.row}>
          <Mascot emoji={opp.avatar} bubble={oppBubble()} />
        </View>
        <View style={[styles.row, { marginTop: 8 }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{opp.name}</Text>
            <ScoreBar score={opp.score} color={colors.lilacDark} />
          </View>
          <View style={styles.backs}>
            {opp.hand.slice(0, 8).map((c, i) => (
              <View key={c.id} style={{ marginLeft: i === 0 ? 0 : -14 }}><PlayingCard faceDown size="tiny" /></View>
            ))}
            <Text style={styles.count}>×{opp.hand.length}</Text>
          </View>
        </View>
      </Sticker>

      {/* ---------- Table ---------- */}
      <View style={styles.felt}>
        <View style={styles.feltRing} pointerEvents="none" />
        <Bouncy distance={3} duration={700}>
          <Sticker color={myTurn ? colors.pink : colors.white} radius={16} offset={3}>
            <Text style={styles.ribbonText}>{turnText()}</Text>
          </Sticker>
        </Bouncy>

        <View style={styles.pile}>
          <Pressable onPress={onDraw} style={{ alignItems: 'center' }}>
            <Pulse active={shouldDraw}>
              <View style={{ width: 72, height: 100 }}>
                <View style={[styles.stackBack, { left: 6, top: 6 }]} />
                <View style={[styles.stackBack, { left: 3, top: 3 }]} />
                <PlayingCard faceDown />
              </View>
            </Pulse>
            <Text style={styles.pileLabel}>{shouldDraw ? 'Tap to draw!' : `Deck (${game.deck.length})`}</Text>
          </Pressable>

          <View style={{ alignItems: 'center' }}>
            <PlayingCard key={topCard.id + game.discard.length} card={topCard} tilt={tilt} drop />
            <Text style={styles.pileLabel}>Discard</Text>
          </View>
        </View>

        <View style={styles.badges}>
          {game.demand && <Badge color={colors.lilac} text={`🃏 Play ${demandText(game.demand)}`} />}
          {game.pendingDraw > 0 && <Badge color={colors.pink} text={`⚠️ +${game.pendingDraw} cards`} />}
          {game.pendingSkip && <Badge color={colors.butter} text="⏭ Skip!" />}
        </View>
        <Text style={styles.message} numberOfLines={2}>{game.message}</Text>

        {toast ? <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View> : null}
      </View>

      {/* ---------- My panel + fan of cards ---------- */}
      <View style={styles.mePanel}>
        <View style={[styles.row, { paddingHorizontal: 16 }]}>
          <Text style={{ fontSize: 30 }}>{me.avatar}</Text>
          <View style={{ flex: 1, marginHorizontal: 10 }}>
            <Text style={styles.name}>{me.name}</Text>
            <ScoreBar score={me.score} color={colors.mintDark} />
          </View>
          {canCancelSkip && <CuteButton small title="Take skip" color={colors.butter} onPress={() => setGame(takeSkip(game))} />}
          {myTurn && game.pendingDraw > 0 && <CuteButton small title={`Draw ${game.pendingDraw}`} color={colors.pink} onPress={onDraw} />}
        </View>
        <HandFan hand={me.hand} playable={myPlayable} myTurn={myTurn} onPress={onCardPress} />
      </View>

      {/* ---------- Jack: choose suit or value ---------- */}
      <Modal visible={!!jackCard} transparent animationType="fade" onRequestClose={() => setJackCard(null)}>
        <View style={styles.overlay}>
          <Sticker color={colors.white} radius={28} style={{ width: '100%', maxWidth: 360 }} innerStyle={{ padding: 20 }}>
            <Text style={styles.modalTitle}>Wild Jack! 🃏</Text>
            <Text style={styles.modalSub}>Demand a suit...</Text>
            <View style={styles.wrapRow}>
              {SUIT_KEYS.map((s) => (
                <Pressable key={s} onPress={() => pickDemand({ type: 'suit', value: s })}>
                  <Sticker color={SUITS[s].bg} radius={16} offset={4}>
                    <Text style={{ fontSize: 28, color: SUITS[s].color, width: 52, height: 52, textAlign: 'center', lineHeight: 52 }}>{SUITS[s].symbol}</Text>
                  </Sticker>
                </Pressable>
              ))}
            </View>
            <Text style={styles.modalSub}>...or a value</Text>
            <View style={styles.wrapRow}>
              {VALUES.map((v) => (
                <Pressable key={v} onPress={() => pickDemand({ type: 'value', value: v })}>
                  <Sticker color={colors.butter} radius={12} offset={3}>
                    <Text style={styles.valChip}>{v}</Text>
                  </Sticker>
                </Pressable>
              ))}
            </View>
            <CuteButton small title="Cancel" color={colors.lilac} onPress={() => setJackCard(null)} style={{ marginTop: 14, alignSelf: 'center' }} />
          </Sticker>
        </View>
      </Modal>

      {/* ---------- Round finished ---------- */}
      <Modal visible={game.phase === 'roundEnd'} transparent animationType="fade">
        <View style={styles.overlay}>
          {rr && rr.winnerId === 'human' && <Confetti count={18} />}
          <Sticker color={colors.white} radius={28} style={{ width: '100%', maxWidth: 360 }} innerStyle={{ padding: 20 }}>
            <Text style={styles.modalTitle}>{roundTitle()}</Text>
            {rr && rr.rows.map((r) => (
              <View key={r.id} style={styles.resultRow}>
                <Text style={styles.resultName}>{r.avatar} {r.name}</Text>
                <Text style={styles.resultPts}>+{r.pts}</Text>
                <Text style={styles.resultTotal}>{r.total}</Text>
              </View>
            ))}
            <CuteButton title="Next round ➜" onPress={() => setGame(startRound(game))} style={{ marginTop: 18 }} />
          </Sticker>
        </View>
      </Modal>

      {/* ---------- Game over ---------- */}
      <Modal visible={game.phase === 'gameOver'} transparent animationType="fade">
        <View style={styles.overlay}>
          {game.winnerId === 'human' && <Confetti />}
          <Sticker color={colors.white} radius={28} style={{ width: '100%', maxWidth: 360 }} innerStyle={{ padding: 20 }}>
            <Bouncy distance={10} duration={500}>
              <Text style={{ fontSize: 64, textAlign: 'center' }}>{game.winnerId === 'human' ? '🏆' : '😿'}</Text>
            </Bouncy>
            <Text style={styles.modalTitle}>
              {game.winnerId === 'human' ? 'You win the game!' : `${gameWinner ? gameWinner.name : ''} wins the game`}
            </Text>
            {game.players.map((p) => (
              <View key={p.id} style={styles.resultRow}>
                <Text style={styles.resultName}>{p.avatar} {p.name}</Text>
                <Text style={styles.resultTotal}>{p.score}{p.eliminated ? '  ❌' : '  👑'}</Text>
              </View>
            ))}
            <Text style={styles.saveText}>
              {saveStatus === 'saving' && 'Saving result...'}
              {saveStatus === 'saved' && '✅ Saved to history'}
              {saveStatus === 'failed' && '⚠️ Could not save (check Firebase setup / internet)'}
            </Text>
            <CuteButton title="Play again 🔄" onPress={restart} style={{ marginTop: 10 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 6 }}>
              <CuteButton small title="🏆 History" color={colors.butter} onPress={() => goTo('History')} />
              <CuteButton small title="🏠 Home" color={colors.lilac} onPress={() => goTo('Home')} />
            </View>
          </Sticker>
        </View>
      </Modal>
    </Screen>
  );
}

// ---- Your hand drawn as a fan (cards rotate and sit on an arc) ----
function HandFan({ hand, playable, myTurn, onPress }) {
  const { width } = useWindowDimensions();
  const W = 66;
  const n = hand.length;
  const spacing = n <= 1 ? 0 : Math.min(W + 8, Math.max(24, (width - 32 - W) / (n - 1)));
  const total = spacing * (n - 1) + W;
  const fits = total + 32 <= width;
  const startX = fits ? (width - total) / 2 : 16;
  const contentWidth = fits ? width : total + 32;
  const mid = (n - 1) / 2;
  const step = Math.min(5, 40 / Math.max(n, 1)); // degrees between neighbouring cards

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ width: contentWidth, height: 140 }}>
      {hand.map((c, i) => {
        const off = i - mid;
        const isPlayable = playable.includes(c.id);
        return (
          <View
            key={c.id}
            style={{
              position: 'absolute', left: startX + i * spacing, top: 30, zIndex: isPlayable ? 10 : 1,
              transform: [{ translateY: Math.min(14, off * off * 1.2) }, { rotate: `${off * step}deg` }],
            }}
          >
            <PlayingCard card={c} onPress={() => onPress(c)} lifted={isPlayable} dimmed={myTurn && !isPlayable} />
          </View>
        );
      })}
    </ScrollView>
  );
}

// Progress bar showing how close a player is to 502.
function ScoreBar({ score, color }) {
  const pct = Math.min(100, (score / TARGET) * 100);
  return (
    <View>
      <View style={styles.barBg}><View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} /></View>
      <Text style={styles.scoreText}>{score} / {TARGET} {score >= 400 ? '🔥' : ''}</Text>
    </View>
  );
}

function Badge({ color, text }) {
  return (
    <Sticker color={color} radius={12} offset={3}>
      <Text style={styles.badgeText}>{text}</Text>
    </Sticker>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  roundBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '900', color: colors.ink, fontSize: 15 },
  backs: { flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
  count: { marginLeft: 6, fontWeight: '900', color: colors.ink },
  barBg: { height: 12, borderRadius: 7, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.ink, overflow: 'hidden', marginTop: 3 },
  barFill: { height: 8, borderRadius: 5 },
  scoreText: { fontSize: 11, fontWeight: '800', color: colors.ink, marginTop: 1 },

  felt: {
    flex: 1, marginHorizontal: 14, marginVertical: 10, borderRadius: 36, backgroundColor: colors.mint,
    borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'space-evenly', overflow: 'hidden',
  },
  feltRing: { position: 'absolute', top: 8, left: 8, right: 8, bottom: 8, borderRadius: 28, borderWidth: 2, borderColor: colors.white, borderStyle: 'dashed' },
  ribbonText: { fontWeight: '900', color: colors.ink, paddingHorizontal: 14, paddingVertical: 6, fontSize: 14 },
  pile: { flexDirection: 'row', gap: 36, alignItems: 'flex-start' },
  stackBack: { position: 'absolute', width: 66, height: 94, borderRadius: 14, backgroundColor: colors.pink, borderWidth: 3, borderColor: colors.ink },
  pileLabel: { marginTop: 8, fontSize: 12, fontWeight: '900', color: colors.ink },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, minHeight: 4 },
  badgeText: { fontWeight: '900', color: colors.ink, fontSize: 12, paddingHorizontal: 10, paddingVertical: 4 },
  message: { textAlign: 'center', color: colors.ink, fontWeight: '800', fontSize: 13, paddingHorizontal: 20 },
  toast: { position: 'absolute', bottom: 10, backgroundColor: colors.ink, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18 },
  toastText: { color: colors.white, fontWeight: '800' },

  mePanel: { backgroundColor: colors.pink, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingTop: 12, borderWidth: 3, borderBottomWidth: 0, borderColor: colors.ink },

  overlay: { flex: 1, backgroundColor: 'rgba(67,52,79,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalTitle: { fontSize: 22, fontWeight: '900', color: colors.ink, textAlign: 'center', marginBottom: 12 },
  modalSub: { fontWeight: '800', color: colors.soft, marginTop: 8, marginBottom: 8, textAlign: 'center' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  valChip: { width: 40, height: 40, textAlign: 'center', lineHeight: 40, fontWeight: '900', color: colors.ink, fontSize: 16 },
  resultRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.cream, borderRadius: 16, borderWidth: 2, borderColor: colors.ink, paddingVertical: 10, paddingHorizontal: 14, marginTop: 8 },
  resultName: { flex: 1, fontWeight: '900', color: colors.ink, fontSize: 16 },
  resultPts: { fontWeight: '900', color: colors.pinkDark, marginRight: 14 },
  resultTotal: { fontWeight: '900', color: colors.ink, fontSize: 16 },
  saveText: { textAlign: 'center', marginTop: 12, color: colors.soft, fontWeight: '700', fontSize: 12 },
});
