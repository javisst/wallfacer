Feature: Controls and game-state display
  As a player
  I want keyboard, on-screen, and mouse controls
  So that I can move and build without using a server

  Scenario Outline: Keyboard controls move the current player
    Given a valid game with Blue at row 3 column 3 and Red at row 4 column 4
    And there are no walls
    And Blue is the current player
    When the <key> key is pressed
    Then Blue should be at row <row> column <column>
    And Red should be the current player

    Examples:
      | key       | row | column |
      | ArrowUp   | 2   | 3      |
      | w         | 2   | 3      |
      | ArrowDown | 4   | 3      |
      | s         | 4   | 3      |
      | ArrowLeft | 3   | 2      |
      | a         | 3   | 2      |
      | ArrowRight| 3   | 4      |
      | d         | 3   | 4      |

  Scenario: On-screen arrow buttons move the current player
    Given a valid game with Blue at row 3 column 3 and Red at row 4 column 4
    And there are no walls
    And Blue is the current player
    When the on-screen north arrow is clicked
    Then Blue should be at row 2 column 3
    And Red should be the current player

  Scenario: Clicking a board cell builds a wall
    Given a valid game with Blue at row 7 column 3 and Red at row 0 column 3
    And there are no walls
    And Blue is the current player
    When row 3 column 5 is clicked
    Then there should be a Blue wall at row 3 column 5
    And Red should be the current player

  Scenario: The current state is visible
    Given a valid game with Blue at row 7 column 3 and Red at row 0 column 3
    And there are no walls
    And Blue is the current player
    Then the current player indicator should show Blue
    And the turn count should be visible
    And the wall counts should be visible

  Scenario: There is no pass or skip control
    Given a valid game with Blue at row 7 column 3 and Red at row 0 column 3
    And there are no walls
    And Blue is the current player
    Then there should be no pass or skip control
