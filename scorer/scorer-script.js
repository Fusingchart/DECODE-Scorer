// FTC DECODE Match Scorer - Alliance-based JavaScript Implementation
class DecodeMatchScorer {
    constructor() {
        this.scores = {
            red: {
                auto: {
                    leave: 0,
                    classified: 0,
                    overflow: 0,
                    patternClassified: 0,
                    motif: 0
                },
                teleop: {
                    classified: 0,
                    overflow: 0,
                    depot: 0,
                    patternClassified: 0,
                    motif: 0,
                    basePartial: 0,
                    baseFull: 0,
                    baseBonus: false
                }
            },
            blue: {
                auto: {
                    leave: 0,
                    classified: 0,
                    overflow: 0,
                    patternClassified: 0,
                    motif: 0
                },
                teleop: {
                    classified: 0,
                    overflow: 0,
                    depot: 0,
                    patternClassified: 0,
                    motif: 0,
                    basePartial: 0,
                    baseFull: 0,
                    baseBonus: false
                }
            }
        };

        this.matchHistory = JSON.parse(localStorage.getItem('decodeMatchHistory') || '[]');
        this.currentMatch = null;
        
        // RP Thresholds based on event type
        this.rpThresholds = {
            other: {
                movement: 16,
                goal: 36,
                pattern: 18
            },
            regional: {
                movement: 21,
                goal: 0, // TBA
                pattern: 0 // TBA
            },
            championship: {
                movement: 0, // TBA
                goal: 0, // TBA
                pattern: 0 // TBA
            }
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.updateDisplay();
        this.loadMatchHistory();
        this.updateRPThresholds();
        this.updateScoringMode();
    }

    bindEvents() {
        // Mobile Navigation Toggle
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');

        if (navToggle && navMenu) {
            navToggle.addEventListener('click', function() {
                navMenu.classList.toggle('active');
                navToggle.classList.toggle('active');
            });

            // Close mobile menu when clicking on a link
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                    navToggle.classList.remove('active');
                });
            });
        }

        // Counter buttons
        document.querySelectorAll('.counter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                const period = e.target.dataset.period;
                const alliance = e.target.dataset.alliance;
                const points = parseInt(e.target.dataset.points);
                const isPlus = e.target.classList.contains('plus');
                
                this.updateCounter(action, period, alliance, isPlus);
            });
        });

        // Checkboxes
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const action = e.target.dataset.action;
                const period = e.target.dataset.period;
                const alliance = e.target.dataset.alliance;
                
                this.toggleScore(action, period, alliance, 0);
            });
        });

        // Team input changes
        document.getElementById('redTeams').addEventListener('input', (e) => {
            this.updateAllianceDisplay('red', e.target.value);
        });

        document.getElementById('blueTeams').addEventListener('input', (e) => {
            this.updateAllianceDisplay('blue', e.target.value);
        });

        // Event type change
        document.getElementById('eventType').addEventListener('change', (e) => {
            this.updateRPThresholds();
        });

        // Scoring mode change
        document.getElementById('scoringMode').addEventListener('change', (e) => {
            this.updateScoringMode();
        });

        // Match controls
        document.getElementById('reset-match').addEventListener('click', () => {
            this.resetMatch();
        });

        document.getElementById('save-match').addEventListener('click', () => {
            this.saveMatch();
        });

        document.getElementById('export-data').addEventListener('click', () => {
            this.exportData();
        });
    }

    updateCounter(action, period, alliance, isPlus) {
        const currentValue = this.scores[alliance][period][action] || 0;
        let newValue = isPlus ? currentValue + 1 : Math.max(0, currentValue - 1);
        
        // Add validation for specific limits
        if (action === 'leave' && newValue > 2) {
            newValue = 2; // Maximum 2 robots can leave
            this.showNotification('Maximum 2 robots can leave starting position!', 'error');
        } else if (action === 'baseFull' && newValue > 2) {
            newValue = 2; // Maximum 2 robots can fully return to base
            this.showNotification('Maximum 2 robots can fully return to base!', 'error');
        }
        
        this.scores[alliance][period][action] = newValue;
        
        // Auto-check base bonus when 2 robots fully returned
        if (action === 'baseFull' && newValue === 2) {
            this.scores[alliance][period].baseBonus = true;
            const checkbox = document.getElementById(`${alliance}-base-bonus-checkbox`);
            if (checkbox) checkbox.checked = true;
        } else if (action === 'baseFull' && newValue < 2) {
            this.scores[alliance][period].baseBonus = false;
            const checkbox = document.getElementById(`${alliance}-base-bonus-checkbox`);
            if (checkbox) checkbox.checked = false;
        }
        
        this.updateDisplay();
        this.animateCounter(period, action, alliance);
    }

    toggleScore(action, period, alliance, points) {
        if (action === 'base-bonus') {
            this.scores[alliance][period].baseBonus = !this.scores[alliance][period].baseBonus;
        }
        
        this.updateDisplay();
        this.animateButton(action, period, alliance);
    }

    updateAllianceDisplay(alliance, teams) {
        const displayElement = document.getElementById(`${alliance}AllianceTeams`);
        if (teams.trim()) {
            displayElement.textContent = `Teams: ${teams}`;
        } else {
            displayElement.textContent = 'Teams: -';
        }
    }

    updateDisplay() {
        // Update counter displays for both alliances
        ['red', 'blue'].forEach(alliance => {
            Object.keys(this.scores[alliance].auto).forEach(action => {
                const countElement = document.getElementById(`${alliance}-auto-${action}-count`);
                if (countElement) {
                    countElement.textContent = this.scores[alliance].auto[action];
                }
            });

            Object.keys(this.scores[alliance].teleop).forEach(action => {
                const countElement = document.getElementById(`${alliance}-teleop-${action}-count`);
                if (countElement) {
                    countElement.textContent = this.scores[alliance].teleop[action];
                }
            });

            // Update scores
            const autoScore = this.calculateAutoScore(alliance);
            const teleopScore = this.calculateTeleopScore(alliance);
            const totalScore = autoScore + teleopScore;

            document.getElementById(`${alliance}-auto-score`).textContent = autoScore;
            document.getElementById(`${alliance}-teleop-score`).textContent = teleopScore;
            document.getElementById(`${alliance}-total-score`).textContent = totalScore;

            // Update ranking points
            this.updateRankingPoints(alliance);
        });

        // Update match result
        this.updateMatchResult();
        
        // Update real-time score display
        this.updateRealtimeScore();
    }

    calculateAutoScore(alliance) {
        let score = 0;
        
        // LEAVE
        score += this.scores[alliance].auto.leave * 3;
        
        // ARTIFACT
        score += this.scores[alliance].auto.classified * 3;
        score += this.scores[alliance].auto.overflow * 1;
        
        // PATTERN
        score += this.scores[alliance].auto.patternClassified * 2;
        score += this.scores[alliance].auto.motif * 2;
        
        return score;
    }

    calculateTeleopScore(alliance) {
        let score = 0;
        
        // ARTIFACT
        score += this.scores[alliance].teleop.classified * 3;
        score += this.scores[alliance].teleop.overflow * 1;
        score += this.scores[alliance].teleop.depot * 1;
        
        // PATTERN
        score += this.scores[alliance].teleop.patternClassified * 2;
        score += this.scores[alliance].teleop.motif * 2;
        
        // BASE
        score += this.scores[alliance].teleop.basePartial * 5;
        score += this.scores[alliance].teleop.baseFull * 10;
        if (this.scores[alliance].teleop.baseBonus) score += 10;
        
        return score;
    }

    updateRankingPoints(alliance) {
        const eventType = document.getElementById('eventType').value;
        const thresholds = this.rpThresholds[eventType];
        
        const autoScore = this.calculateAutoScore(alliance);
        const teleopScore = this.calculateTeleopScore(alliance);
        
        // Movement RP (LEAVE + BASE points)
        const leavePoints = this.scores[alliance].auto.leave * 3;
        const basePoints = this.scores[alliance].teleop.basePartial * 5 + this.scores[alliance].teleop.baseFull * 10;
        const movementPoints = leavePoints + basePoints;
        const movementRP = (thresholds.movement > 0 && movementPoints >= thresholds.movement) ? 1 : 0;
        
        // Goal RP (artifacts scored through square)
        const goalPoints = this.scores[alliance].auto.classified + this.scores[alliance].teleop.classified;
        const goalRP = (thresholds.goal > 0 && goalPoints >= thresholds.goal) ? 1 : 0;
        
        // Pattern RP
        const patternPoints = this.scores[alliance].auto.patternClassified * 2 + 
                            this.scores[alliance].auto.motif * 2 +
                            this.scores[alliance].teleop.patternClassified * 2 + 
                            this.scores[alliance].teleop.motif * 2;
        const patternRP = (thresholds.pattern > 0 && patternPoints >= thresholds.pattern) ? 1 : 0;
        
        // Win/Tie RP (calculated in updateMatchResult)
        const winRP = 0; // Will be updated in updateMatchResult
        
        // Update display
        document.getElementById(`${alliance}-movement-rp`).textContent = movementRP;
        document.getElementById(`${alliance}-goal-rp`).textContent = goalRP;
        document.getElementById(`${alliance}-pattern-rp`).textContent = patternRP;
        document.getElementById(`${alliance}-win-rp`).textContent = winRP;
    }

    updateMatchResult() {
        const redTotal = this.calculateAutoScore('red') + this.calculateTeleopScore('red');
        const blueTotal = this.calculateAutoScore('blue') + this.calculateTeleopScore('blue');
        
        const winnerDisplay = document.getElementById('winner-display');
        
        if (redTotal > blueTotal) {
            winnerDisplay.textContent = `🔴 RED ALLIANCE WINS! ${redTotal} - ${blueTotal}`;
            winnerDisplay.className = 'winner red-winner';
            this.updateWinRP('red', 'blue');
        } else if (blueTotal > redTotal) {
            winnerDisplay.textContent = `🔵 BLUE ALLIANCE WINS! ${blueTotal} - ${redTotal}`;
            winnerDisplay.className = 'winner blue-winner';
            this.updateWinRP('blue', 'red');
        } else if (redTotal > 0 || blueTotal > 0) {
            winnerDisplay.textContent = `🤝 TIE! ${redTotal} - ${blueTotal}`;
            winnerDisplay.className = 'winner tie';
            this.updateWinRP('tie', 'tie');
        } else {
            winnerDisplay.textContent = 'Enter scores to see result';
            winnerDisplay.className = 'winner';
            document.getElementById('red-win-rp').textContent = '0';
            document.getElementById('blue-win-rp').textContent = '0';
        }
    }

    updateWinRP(winner, loser) {
        if (winner === 'tie') {
            document.getElementById('red-win-rp').textContent = '1';
            document.getElementById('blue-win-rp').textContent = '1';
        } else {
            document.getElementById(`${winner}-win-rp`).textContent = '3';
            document.getElementById(`${loser}-win-rp`).textContent = '0';
        }
    }

    updateRPThresholds() {
        const eventType = document.getElementById('eventType').value;
        const thresholds = this.rpThresholds[eventType];
        
        document.getElementById('movement-threshold').textContent = 
            `Threshold: ${thresholds.movement > 0 ? thresholds.movement : 'TBA'}`;
        document.getElementById('goal-threshold').textContent = 
            `Threshold: ${thresholds.goal > 0 ? thresholds.goal : 'TBA'}`;
        document.getElementById('pattern-threshold').textContent = 
            `Threshold: ${thresholds.pattern > 0 ? thresholds.pattern : 'TBA'}`;
        
        // Update ranking points for both alliances
        this.updateRankingPoints('red');
        this.updateRankingPoints('blue');
    }

    updateScoringMode() {
        const mode = document.getElementById('scoringMode').value;
        
        // Get all alliance sections (both AUTO and TELEOP)
        const redAllianceSections = document.querySelectorAll('.alliance-section.red-alliance');
        const blueAllianceSections = document.querySelectorAll('.alliance-section.blue-alliance');
        const redHeader = document.querySelector('.alliance.red-alliance');
        const blueHeader = document.querySelector('.alliance.blue-alliance');
        const vsSection = document.querySelector('.vs-section');
        const scoringContainer = document.querySelector('.scoring-container');
        const allianceHeader = document.querySelector('.alliance-header');
        
        // Get score summary sections
        const redScoreSection = document.querySelector('.alliance-score-section.red-alliance');
        const blueScoreSection = document.querySelector('.alliance-score-section.blue-alliance');
        const matchResult = document.querySelector('.match-result');
        
        // Reset all visibility
        redAllianceSections.forEach(section => section.classList.remove('hidden'));
        blueAllianceSections.forEach(section => section.classList.remove('hidden'));
        redHeader.classList.remove('hidden');
        blueHeader.classList.remove('hidden');
        vsSection.classList.remove('hidden');
        scoringContainer.classList.remove('single-alliance');
        allianceHeader.classList.remove('hidden');
        if (redScoreSection) redScoreSection.classList.remove('hidden');
        if (blueScoreSection) blueScoreSection.classList.remove('hidden');
        if (matchResult) matchResult.classList.remove('hidden');
        
        if (mode === 'red-only') {
            blueAllianceSections.forEach(section => section.classList.add('hidden'));
            blueHeader.classList.add('hidden');
            vsSection.classList.add('hidden');
            scoringContainer.classList.add('single-alliance');
            allianceHeader.classList.add('hidden');
            if (blueScoreSection) blueScoreSection.classList.add('hidden');
            if (matchResult) matchResult.classList.add('hidden');
        } else if (mode === 'blue-only') {
            redAllianceSections.forEach(section => section.classList.add('hidden'));
            redHeader.classList.add('hidden');
            vsSection.classList.add('hidden');
            scoringContainer.classList.add('single-alliance');
            allianceHeader.classList.add('hidden');
            if (redScoreSection) redScoreSection.classList.add('hidden');
            if (matchResult) matchResult.classList.add('hidden');
        }
    }

    updateRealtimeScore() {
        const redTotal = this.calculateAutoScore('red') + this.calculateTeleopScore('red');
        const blueTotal = this.calculateAutoScore('blue') + this.calculateTeleopScore('blue');
        
        document.getElementById('realtimeRedScore').textContent = redTotal;
        document.getElementById('realtimeBlueScore').textContent = blueTotal;
    }

    animateCounter(period, action, alliance) {
        const countElement = document.getElementById(`${alliance}-${period}-${action}-count`);
        if (countElement) {
            countElement.classList.add('pulse');
            setTimeout(() => {
                countElement.classList.remove('pulse');
            }, 600);
        }
    }

    animateButton(action, period, alliance) {
        const button = document.querySelector(`[data-action="${action}"][data-period="${period}"][data-alliance="${alliance}"]`);
        if (button) {
            button.classList.add('pulse');
            setTimeout(() => {
                button.classList.remove('pulse');
            }, 600);
        }
    }

    resetMatch() {
        if (confirm('Are you sure you want to reset the current match? All progress will be lost.')) {
            this.scores = {
                red: {
                    auto: {
                        leave: 0,
                        classified: 0,
                        overflow: 0,
                        patternClassified: 0,
                        motif: 0
                    },
                    teleop: {
                        classified: 0,
                        overflow: 0,
                        depot: 0,
                        patternClassified: 0,
                        motif: 0,
                        basePartial: 0,
                        baseFull: 0,
                        baseBonus: false
                    }
                },
                blue: {
                    auto: {
                        leave: 0,
                        classified: 0,
                        overflow: 0,
                        patternClassified: 0,
                        motif: 0
                    },
                    teleop: {
                        classified: 0,
                        overflow: 0,
                        depot: 0,
                        patternClassified: 0,
                        motif: 0,
                        basePartial: 0,
                        baseFull: 0,
                        baseBonus: false
                    }
                }
            };
            
            this.updateDisplay();
            this.showNotification('Match reset successfully!', 'success');
        }
    }

    saveMatch() {
        const matchNumber = document.getElementById('matchNumber').value;
        const redTeams = document.getElementById('redTeams').value;
        const blueTeams = document.getElementById('blueTeams').value;
        
        if (!matchNumber || !redTeams || !blueTeams) {
            this.showNotification('Please enter match number and both alliance teams!', 'error');
            return;
        }
        
        const redTotal = this.calculateAutoScore('red') + this.calculateTeleopScore('red');
        const blueTotal = this.calculateAutoScore('blue') + this.calculateTeleopScore('blue');
        
        const matchData = {
            id: Date.now(),
            matchNumber: parseInt(matchNumber),
            timestamp: new Date().toISOString(),
            eventType: document.getElementById('eventType').value,
            redTeams: redTeams,
            blueTeams: blueTeams,
            redScores: { ...this.scores.red },
            blueScores: { ...this.scores.blue },
            redAutoScore: this.calculateAutoScore('red'),
            redTeleopScore: this.calculateTeleopScore('red'),
            redTotalScore: redTotal,
            blueAutoScore: this.calculateAutoScore('blue'),
            blueTeleopScore: this.calculateTeleopScore('blue'),
            blueTotalScore: blueTotal,
            winner: redTotal > blueTotal ? 'red' : blueTotal > redTotal ? 'blue' : 'tie',
            redRankingPoints: this.calculateRankingPoints('red'),
            blueRankingPoints: this.calculateRankingPoints('blue')
        };
        
        // Check if match already exists
        const existingIndex = this.matchHistory.findIndex(
            match => match.matchNumber === matchData.matchNumber
        );
        
        if (existingIndex >= 0) {
            if (confirm('A match with this number already exists. Do you want to overwrite it?')) {
                this.matchHistory[existingIndex] = matchData;
            } else {
                return;
            }
        } else {
            this.matchHistory.push(matchData);
        }
        
        localStorage.setItem('decodeMatchHistory', JSON.stringify(this.matchHistory));
        this.loadMatchHistory();
        this.showNotification('Match saved successfully!', 'success');
    }

    calculateRankingPoints(alliance) {
        const eventType = document.getElementById('eventType').value;
        const thresholds = this.rpThresholds[eventType];
        
        const leavePoints = this.scores[alliance].auto.leave * 3;
        const basePoints = this.scores[alliance].teleop.basePartial * 5 + this.scores[alliance].teleop.baseFull * 10;
        const movementPoints = leavePoints + basePoints;
        const goalPoints = this.scores[alliance].auto.classified + this.scores[alliance].teleop.classified;
        const patternPoints = this.scores[alliance].auto.patternClassified * 2 + 
                            this.scores[alliance].auto.motif * 2 +
                            this.scores[alliance].teleop.patternClassified * 2 + 
                            this.scores[alliance].teleop.motif * 2;
        
        const redTotal = this.calculateAutoScore('red') + this.calculateTeleopScore('red');
        const blueTotal = this.calculateAutoScore('blue') + this.calculateTeleopScore('blue');
        
        let winRP = 0;
        if (redTotal > blueTotal && alliance === 'red') winRP = 3;
        else if (blueTotal > redTotal && alliance === 'blue') winRP = 3;
        else if (redTotal === blueTotal && redTotal > 0) winRP = 1;
        
        return {
            movement: (thresholds.movement > 0 && movementPoints >= thresholds.movement) ? 1 : 0,
            goal: (thresholds.goal > 0 && goalPoints >= thresholds.goal) ? 1 : 0,
            pattern: (thresholds.pattern > 0 && patternPoints >= thresholds.pattern) ? 1 : 0,
            win: winRP
        };
    }

    loadMatchHistory() {
        const tbody = document.getElementById('history-body');
        tbody.innerHTML = '';
        
        // Sort by timestamp (newest first)
        const sortedHistory = [...this.matchHistory].sort((a, b) => 
            new Date(b.timestamp) - new Date(a.timestamp)
        );
        
        sortedHistory.forEach(match => {
            const row = document.createElement('tr');
            const redTotalRP = match.redRankingPoints.movement + match.redRankingPoints.goal + 
                             match.redRankingPoints.pattern + match.redRankingPoints.win;
            const blueTotalRP = match.blueRankingPoints.movement + match.blueRankingPoints.goal + 
                              match.blueRankingPoints.pattern + match.blueRankingPoints.win;
            
            const winnerText = match.winner === 'red' ? '🔴 Red' : 
                             match.winner === 'blue' ? '🔵 Blue' : '🤝 Tie';
            
            row.innerHTML = `
                <td>${match.matchNumber}</td>
                <td>${match.redTeams}</td>
                <td><strong>${match.redTotalScore}</strong></td>
                <td>${match.blueTeams}</td>
                <td><strong>${match.blueTotalScore}</strong></td>
                <td>${winnerText}</td>
                <td>
                    <button class="btn btn-sm" onclick="scorer.loadMatch(${match.id})">Load</button>
                    <button class="btn btn-sm btn-secondary" onclick="scorer.deleteMatch(${match.id})">Delete</button>
                </td>
            `;
            
            tbody.appendChild(row);
        });
    }

    loadMatch(matchId) {
        const match = this.matchHistory.find(m => m.id === matchId);
        if (match) {
            this.scores = {
                red: { ...match.redScores },
                blue: { ...match.blueScores }
            };
            document.getElementById('matchNumber').value = match.matchNumber;
            document.getElementById('redTeams').value = match.redTeams;
            document.getElementById('blueTeams').value = match.blueTeams;
            document.getElementById('eventType').value = match.eventType;
            this.updateDisplay();
            this.updateAllianceDisplay('red', match.redTeams);
            this.updateAllianceDisplay('blue', match.blueTeams);
            this.showNotification('Match loaded successfully!', 'success');
        }
    }

    deleteMatch(matchId) {
        if (confirm('Are you sure you want to delete this match?')) {
            this.matchHistory = this.matchHistory.filter(m => m.id !== matchId);
            localStorage.setItem('decodeMatchHistory', JSON.stringify(this.matchHistory));
            this.loadMatchHistory();
            this.showNotification('Match deleted successfully!', 'success');
        }
    }

    exportData() {
        if (this.matchHistory.length === 0) {
            this.showNotification('No match data to export!', 'error');
            return;
        }
        
        const dataStr = JSON.stringify(this.matchHistory, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `decode-matches-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully!', 'success');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            animation: 'slideIn 0.3s ease-out',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });
        
        // Set background color based on type
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            info: '#3498db'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .btn-sm {
        padding: 5px 10px;
        font-size: 0.8rem;
        margin: 2px;
    }
`;
document.head.appendChild(style);

// Initialize the scorer when the page loads
let scorer;
document.addEventListener('DOMContentLoaded', () => {
    scorer = new DecodeMatchScorer();
});

// Add some utility functions for debugging
window.scorer = scorer;
