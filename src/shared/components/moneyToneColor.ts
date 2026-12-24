import { colors } from '../../configs/colors';
import type { MoneyTone } from '../money';

export const MONEY_TONE_COLOR: Record<MoneyTone, string> = {
  profit: colors.money.profit,
  loss: colors.money.loss,
  neutral: colors.auxiliary.white,
};
