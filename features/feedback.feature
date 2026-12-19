Feature: Action feedback
  As a player
  I want clear feedback for blocked moves and turn changes
  So that I always know what happened and whose turn it is

  Scenario: A wall collision gives visual feedback without changing the turn
    Given a valid game with Blue at row 3 column 3 and Red at row 4 column 4
    And there is a Blue wall at row 2 column 3
    And Blue is the current player
    When the ArrowUp key is pressed
    Then the action feedback should say Blue is blocked by a wall
    And the blocked cell should be marked at row 2 column 3
    And Blue should remain the current player
    And the turn count should be 0

  Scenario: A successful move announces the next turn
    Given the random starting player is Blue
    When a new game is started
    And the ArrowUp key is pressed
    Then the action feedback should say Red's turn
    And the current player indicator should show Red
