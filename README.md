# Cloud Relay 16

A bilingual 60-second reaction game for event booths. No sign-up or network calls.

## Play
Open index.html in a browser. Choose Start relay, then match each symbol by clicking, tapping or pressing 1, 2 or 3. Compare your score on the device's top-five board. The result returns to the start screen after 12 seconds, or choose Next player. EN/VI switches the interface.

The daily course is selected by UTC date, so players on the same day get the same ordered beacons. The three shapes also have text labels, so matching does not depend on color. Local storage is optional and holds only numeric scores. This is not an online leaderboard.

## Build and test
1. Open RelayDecks.java in an IntelliJ IDEA Java project configured with JDK 21, and run RelayDecks.main with this folder as the working directory. Alternatively, use: java RelayDecks.java
2. Run: node build-ranked.cjs
3. Run: node test-ranked.cjs and node test.cjs
4. Copy Cloud-Relay-16-Ranked-Preview.html to index.html for static hosting.

IntelliJ IDEA 2026.3.1 was used to format, compile and run the Java generator. It validates 16 deterministic courses of 384 beacons: each block of three contains all three shapes, and adjacent beacons never repeat. The web build embeds its JSON output. Automated UI checks run against a simulated DOM; they do not replace real-device playtesting. Earlier baseline simulation covered 1,000 start/finish/reset cycles.

## Methodology
A short loop keeps the booth line moving. The same course and numbered controls make back-to-back comparisons understandable. Anonymous local scoring works without a service, and the next-player reset leaves no previous round in progress. The caterpillar illustration is original SVG. No third-party logos, music, data or SDKs are included.

