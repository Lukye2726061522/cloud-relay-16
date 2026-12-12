import java.util.Arrays;
import java.util.SplittableRandom;
import java.util.stream.IntStream;

/**
 * Generates repeatable, balanced beacon sequences for the offline booth build.
 */
public final class RelayDecks {
    private static final int DECK_COUNT = 16;
    private static final int DECK_LENGTH = 384;
    private static final long BASE_SEED = 0xC10D16L;

    static int[] deck(long seed) {
        var random = new SplittableRandom(seed);
        var output = new int[DECK_LENGTH];
        for (int i = 0; i < output.length; i += 3) {
            var block = new int[]{0, 1, 2};
            for (int j = 2; j > 0; --j) {
                int k = random.nextInt(j + 1), t = block[j];
                block[j] = block[k];
                block[k] = t;
            }
            if (i > 0 && block[0] == output[i - 1]) {
                int k = random.nextInt(1, 3), t = block[k];
                block[k] = block[0];
                block[0] = t;
            }
            System.arraycopy(block, 0, output, i, 3);
        }
        return output;
    }

    private static void verify(int[] deck) {
        for (int i = 0; i < deck.length; i += 3) {
            int[] triplet = Arrays.copyOfRange(deck, i, i + 3);
            Arrays.sort(triplet);
            if (!Arrays.equals(triplet, new int[]{0, 1, 2}))
                throw new IllegalStateException("Unbalanced block starting at " + i);
            if (i > 0 && deck[i] == deck[i - 1])
                throw new IllegalStateException("Repeated beacon at " + i);
        }
    }

    public static void main(String[] args) throws java.io.IOException {
        var decks = IntStream.range(0, DECK_COUNT).mapToObj(i -> deck(BASE_SEED + i)).toArray(int[][]::new);
        for (int i = 0; i < decks.length; i++) {
            verify(decks[i]);
            if (!Arrays.equals(decks[i], deck(BASE_SEED + i)))
                throw new IllegalStateException("Nondeterministic sequence " + i);
            for (int j = 0; j < i; j++) {
                if (Arrays.equals(decks[i], decks[j]))
                    throw new IllegalStateException("Duplicate sequence " + i);
            }
        }
        java.nio.file.Files.writeString(java.nio.file.Path.of("relay-decks.json"), Arrays.deepToString(decks));
        System.err.printf("Validated %d decks of %d beacons.%n", DECK_COUNT, DECK_LENGTH);
    }
}
