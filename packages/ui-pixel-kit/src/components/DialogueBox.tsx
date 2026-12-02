import React, { useEffect, useState } from 'react';
import type { NpcDialoguePayload } from '../netClient';
import { useGameStore } from '../store';
import { NpcPortraitFrame } from './NpcPortraitFrame';
import {
  RpgChatIcon,
  RpgHealIcon,
  RpgJournalIcon,
  RpgMartIcon,
  RpgSwordIcon,
} from './RpgIcons';

const RPG_DIALOGUE_VARS = {
  // Inherit default Light Parchment or active [data-ui-theme="dark"] root variables
} as React.CSSProperties;

const ACTION_META: Record<
  'BATTLE' | 'HEAL' | 'SHOP' | 'QUEST',
  {
    label: string;
    btnClass: string;
    Icon: React.FC<{ size?: number }>;
  }
> = {
  BATTLE: { label: 'CHIẾN ĐẤU', btnClass: 'rpg-btn-crimson', Icon: RpgSwordIcon },
  HEAL: { label: 'HỒI MÁU', btnClass: 'rpg-btn-forest', Icon: RpgHealIcon },
  SHOP: { label: 'CỬA HÀNG', btnClass: 'rpg-btn-gold', Icon: RpgMartIcon },
  QUEST: { label: 'NHIỆM VỤ', btnClass: 'rpg-btn-cobalt', Icon: RpgJournalIcon },
};

function resolveSpeakerTone(dialogue: NpcDialoguePayload): {
  toneClass: string;
  Icon: React.FC<{ size?: number }>;
} {
  const name = dialogue.npc_name.toLowerCase();
  if (dialogue.action === 'HEAL' || name.includes('joy') || name.includes('y tá')) {
    return { toneClass: 'rpg-dialogue-speaker-forest', Icon: RpgHealIcon };
  }
  if (dialogue.action === 'SHOP' || name.includes('mart') || name.includes('cửa hàng')) {
    return { toneClass: 'rpg-dialogue-speaker-cobalt', Icon: RpgMartIcon };
  }
  if (dialogue.action === 'QUEST' || name.includes('oak') || name.includes('giáo sư')) {
    return { toneClass: 'rpg-dialogue-speaker-forest', Icon: RpgJournalIcon };
  }
  if (dialogue.action === 'BATTLE' || name.includes('gym') || name.includes('thủ lĩnh')) {
    return { toneClass: '', Icon: RpgSwordIcon };
  }
  return { toneClass: 'rpg-dialogue-speaker-cobalt', Icon: RpgChatIcon };
}

export const DialogueBox: React.FC = () => {
  const dialogue = useGameStore((s) => s.dialogue);
  const dismissDialogue = useGameStore((s) => s.dismissDialogue);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const healParty = useGameStore((s) => s.healParty);

  const [shownLen, setShownLen] = useState(0);

  useEffect(() => {
    if (!dialogue) {
      setShownLen(0);
      return;
    }
    setShownLen(0);
    const fullLen = dialogue.text.length;
    const timer = setInterval(() => {
      setShownLen((prev) => {
        if (prev >= fullLen) {
          clearInterval(timer);
          return fullLen;
        }
        return prev + 2;
      });
    }, 18);
    return () => clearInterval(timer);
  }, [dialogue]);

  if (!dialogue) return null;

  const isDone = shownLen >= dialogue.text.length;
  const visibleText = dialogue.text.slice(0, shownLen);
  const actionInfo = dialogue.action ? ACTION_META[dialogue.action] : null;
  const speakerMeta = resolveSpeakerTone(dialogue);
  const SpeakerIcon = speakerMeta.Icon;

  const handleBoxClick = () => {
    if (!isDone) {
      setShownLen(dialogue.text.length);
      return;
    }
    dismissDialogue();
  };

  const handleBoxKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      dismissDialogue();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleBoxClick();
    }
  };

  const handleActionTrigger = (e: React.MouseEvent) => {
    e.stopPropagation();
    const action = dialogue.action;
    dismissDialogue();
    if (action === 'SHOP') setActiveModal('shop');
    else if (action === 'QUEST') setActiveModal('quests');
    else if (action === 'HEAL') void healParty();
  };

  return (
    <div className="rpg-dialogue-wrap" style={RPG_DIALOGUE_VARS}>
      <div
        className="rpg-dialogue-box"
        onClick={handleBoxClick}
        onKeyDown={handleBoxKeyDown}
        role="button"
        tabIndex={0}
        aria-label={`Hộp thoại ${dialogue.npc_name}`}
      >
        <div className="rpg-dialogue-top">
          <span className={`rpg-dialogue-speaker ${speakerMeta.toneClass}`.trim()}>
            <SpeakerIcon size={15} />
            <span>{dialogue.npc_name}</span>
          </span>

          {actionInfo && (
            <button
              type="button"
              className={`rpg-btn ${actionInfo.btnClass} rpg-btn-xs`}
              onClick={handleActionTrigger}
            >
              <actionInfo.Icon size={14} />
              <span>{actionInfo.label}</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <NpcPortraitFrame
            npcId={dialogue.npc_id}
            npcName={dialogue.npc_name}
            size={64}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="rpg-dialogue-text">{visibleText}</p>
          </div>
        </div>

        <div className="rpg-dialogue-footer">
          <span>
            {isDone ? 'Nhấn vào hộp thoại để đóng' : 'Nhấn để hiển thị toàn bộ'}
          </span>
          <span className="rpg-dialogue-caret" aria-hidden="true">
            ▼
          </span>
        </div>
      </div>
    </div>
  );
};
